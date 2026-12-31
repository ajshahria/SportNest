import { beforeEach, describe, expect, it } from "vitest";
import { bookings, ensureIndexes } from "../src/lib/db.js";
import { app, clearDatabase, request, userAgent } from "./helpers.js";
import { dayFromNow, facilityInput } from "./fixtures.js";

let owner;
let player;
let facility;
const tomorrow = dayFromNow(1);

beforeEach(async () => {
  await clearDatabase();
  owner = await userAgent("owner@test.dev");
  player = await userAgent("player@test.dev");
  facility = (await owner.post("/api/facilities").send(facilityInput())).body;
});

const book = (agent, overrides) =>
  agent.post("/api/bookings").send({
    facility_id: facility._id,
    booking_date: tomorrow,
    start: "17:00",
    hours: 1,
    ...overrides,
  });

const decide = (agent, booking, decision) =>
  agent.patch(`/api/bookings/${booking._id}/${decision}`);

const firstSlot = async () =>
  (await player.get(`/api/facilities/${facility._id}/availability`).query({ date: tomorrow }))
    .body[0].status;

const bookingCount = async () =>
  (await owner.get(`/api/facilities/${facility._id}`)).body.booking_count;

describe("bookings an owner received", () => {
  it("lists who booked the owner's facilities", async () => {
    await book(player).expect(201);
    const { body } = await owner.get("/api/bookings/received").expect(200);
    expect(body).toHaveLength(1);
    expect(body[0]).toMatchObject({
      facility_name: "Test Turf",
      user_email: "player@test.dev",
      user_name: "Test Player",
      status: "pending",
    });
  });

  it("shares nothing about the player beyond name and email", async () => {
    await book(player).expect(201);
    const { body } = await owner.get("/api/bookings/received");
    const [mine] = (await player.get("/api/bookings")).body;
    expect(Object.keys(body[0]).sort()).toEqual([...Object.keys(mine), "user_name"].sort());
  });

  it("does not show bookings at someone else's facility", async () => {
    await book(player).expect(201);
    expect((await player.get("/api/bookings/received").expect(200)).body).toEqual([]);
  });

  it("needs a login", async () => {
    await request(app).get("/api/bookings/received").expect(401);
  });
});

describe("accepting", () => {
  it("confirms the booking for the player too", async () => {
    const { body } = await book(player);
    const res = await decide(owner, body, "confirm").expect(200);
    expect(res.body.status).toBe("confirmed");
    expect((await player.get("/api/bookings")).body[0].status).toBe("confirmed");
  });

  it("keeps the hour blocked, even for many simultaneous requests", async () => {
    const { body } = await book(player);
    await decide(owner, body, "confirm").expect(200);
    expect(await firstSlot()).toBe("booked");
    const results = await Promise.all(
      Array.from({ length: 8 }, (_, i) => book(i % 2 ? owner : player)),
    );
    expect(results.map((r) => r.status)).toEqual(Array(8).fill(409));
    expect(await bookingCount()).toBe(1);
  });

  it("still lets the player cancel, which frees the hour", async () => {
    const { body } = await book(player);
    await decide(owner, body, "confirm").expect(200);
    await player.patch(`/api/bookings/${body._id}/cancel`).expect(200);
    expect(await firstSlot()).toBe("free");
    expect(await bookingCount()).toBe(0);
  });

  it("is cancelled when the facility is deleted", async () => {
    const { body } = await book(player);
    await decide(owner, body, "confirm").expect(200);
    await owner.delete(`/api/facilities/${facility._id}`).expect(200);
    expect((await player.get("/api/bookings")).body[0].status).toBe("cancelled");
  });
});

describe("declining", () => {
  it("frees the hour and lowers the count", async () => {
    const { body } = await book(player);
    const res = await decide(owner, body, "decline").expect(200);
    expect(res.body.status).toBe("declined");
    expect(await firstSlot()).toBe("free");
    expect(await bookingCount()).toBe(0);
    await book(player).expect(201);
  });

  it("cannot be cancelled by the player afterwards", async () => {
    const { body } = await book(player);
    await decide(owner, body, "decline").expect(200);
    await player.patch(`/api/bookings/${body._id}/cancel`).expect(400);
    expect(await bookingCount()).toBe(0);
  });
});

describe.each(["confirm", "decline"])("%s", (decision) => {
  it("is refused for anyone but the facility's owner", async () => {
    const { body } = await book(player);
    await decide(player, body, decision).expect(404);
    expect((await bookings.findOne({})).status).toBe("pending");
  });

  it("is refused once the booking has started", async () => {
    const { body } = await book(player);
    await bookings.updateOne({}, { $set: { booking_date: dayFromNow(-1) } });
    const res = await decide(owner, body, decision).expect(400);
    expect(res.body.message).toMatch(/already started/);
  });

  it("is refused after the player cancelled", async () => {
    const { body } = await book(player);
    await player.patch(`/api/bookings/${body._id}/cancel`).expect(200);
    const res = await decide(owner, body, decision).expect(400);
    expect(res.body.message).toMatch(/no longer waiting/);
    expect((await bookings.findOne({})).status).toBe("cancelled");
  });
});

it("accepts only one of two decisions made together", async () => {
  const { body } = await book(player);
  const results = await Promise.all([
    decide(owner, body, "confirm"),
    decide(owner, body, "decline"),
  ]);
  expect(results.map((r) => r.status).sort()).toEqual([200, 400]);
});

it("replaces the index that only protected waiting bookings", async () => {
  await bookings.createIndex(
    { facility_id: 1, booking_date: 1, slots: 1 },
    {
      name: "no_double_booking",
      unique: true,
      partialFilterExpression: { status: "pending" },
    },
  );
  await ensureIndexes();
  await ensureIndexes();
  const unique = (await bookings.indexes()).filter((index) => index.unique);
  expect(unique).toHaveLength(1);
  expect(unique[0].partialFilterExpression).toEqual({
    status: { $in: ["pending", "confirmed"] },
  });
});
