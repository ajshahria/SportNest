import { beforeEach, describe, expect, it } from "vitest";
import { bookings } from "../src/lib/db.js";
import { clearDatabase, userAgent } from "./helpers.js";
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

const bookingCount = async () =>
  (await owner.get(`/api/facilities/${facility._id}`)).body.booking_count;

const slotStatus = async (date = tomorrow) => {
  const res = await player.get(`/api/facilities/${facility._id}/availability`).query({ date });
  return Object.fromEntries(res.body.map((s) => [s.start, s.status]));
};

describe("booking", () => {
  it("saves a pending booking and works out the price itself", async () => {
    const res = await book(player, { hours: 2, total_price: 1, user_email: "x@y.dev" });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      facility_name: "Test Turf",
      user_email: "player@test.dev",
      booking_date: tomorrow,
      time_slot: "17:00-19:00",
      hours: 2,
      total_price: 3000,
      status: "pending",
    });
    expect(await bookingCount()).toBe(1);
  });

  it.each([
    ["an hour the facility does not offer", { start: "20:00" }],
    ["a stretch that runs across a gap", { start: "19:00", hours: 2 }],
    ["a stretch that runs past the last slot", { start: "21:00", hours: 2 }],
    ["a date in the past", { booking_date: dayFromNow(-1) }],
    ["a date that does not exist", { booking_date: "2030-02-30" }],
    ["half an hour", { hours: 0.5 }],
    ["zero hours", { hours: 0 }],
  ])("rejects %s", async (_, overrides) => {
    await book(player, overrides).expect(400);
    expect(await bookingCount()).toBe(0);
  });

  it("rejects an overlapping booking", async () => {
    await book(player, { start: "17:00", hours: 2 }).expect(201);
    const res = await book(owner, { start: "18:00", hours: 2 });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/just been booked/);
  });

  it("accepts only one of many simultaneous requests for an hour", async () => {
    const results = await Promise.all(
      Array.from({ length: 8 }, (_, i) => book(i % 2 ? owner : player)),
    );
    const statuses = results.map((r) => r.status).sort();
    expect(statuses).toEqual([201, ...Array(7).fill(409)]);
    expect(await bookingCount()).toBe(1);
  });

  it("allows the same hour on another day", async () => {
    await book(player).expect(201);
    await book(player, { booking_date: dayFromNow(2) }).expect(201);
  });
});

describe("availability", () => {
  it("marks booked hours", async () => {
    await book(player, { start: "18:00", hours: 2 });
    expect(await slotStatus()).toEqual({
      "17:00": "free",
      "18:00": "booked",
      "19:00": "booked",
      "21:00": "free",
    });
  });

  it("marks every hour of a past day as past", async () => {
    expect(new Set(Object.values(await slotStatus(dayFromNow(-1))))).toEqual(new Set(["past"]));
  });
});

describe("my bookings", () => {
  it("shows only my own", async () => {
    await book(player);
    expect((await player.get("/api/bookings")).body).toHaveLength(1);
    expect((await owner.get("/api/bookings")).body).toHaveLength(0);
  });

  it("cancels, frees the slot and lowers the count", async () => {
    const { body } = await book(player);
    const res = await player.patch(`/api/bookings/${body._id}/cancel`).expect(200);
    expect(res.body.status).toBe("cancelled");
    expect(await bookingCount()).toBe(0);
    expect((await slotStatus())["17:00"]).toBe("free");
    await book(owner).expect(201);
  });

  it("cancels once only", async () => {
    const { body } = await book(player);
    await player.patch(`/api/bookings/${body._id}/cancel`).expect(200);
    await player.patch(`/api/bookings/${body._id}/cancel`).expect(400);
    expect(await bookingCount()).toBe(0);
  });

  it("keeps several cancelled bookings for the same hour", async () => {
    for (let i = 0; i < 2; i++) {
      const { body } = await book(player).expect(201);
      await player.patch(`/api/bookings/${body._id}/cancel`).expect(200);
    }
  });

  it("does not let me cancel someone else's booking", async () => {
    const { body } = await book(player);
    await owner.patch(`/api/bookings/${body._id}/cancel`).expect(404);
  });

  it("does not cancel a booking that has already started", async () => {
    const { body } = await book(player);
    await bookings.updateOne({}, { $set: { booking_date: dayFromNow(-1) } });
    await player.patch(`/api/bookings/${body._id}/cancel`).expect(400);
  });
});

describe("deleting a facility", () => {
  it("cancels upcoming bookings but keeps them in the player's list", async () => {
    await book(player);
    await owner.delete(`/api/facilities/${facility._id}`).expect(200);
    const { body } = await player.get("/api/bookings");
    expect(body).toHaveLength(1);
    expect(body[0]).toMatchObject({ facility_name: "Test Turf", status: "cancelled" });
  });
});
