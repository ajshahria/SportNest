import { beforeEach, describe, expect, it } from "vitest";
import { app, clearDatabase, request, userAgent } from "./helpers.js";
import { facilityInput } from "./fixtures.js";

let owner;

beforeEach(async () => {
  await clearDatabase();
  owner = await userAgent("owner@test.dev");
});

async function add(overrides) {
  const res = await owner.post("/api/facilities").send(facilityInput(overrides)).expect(201);
  return res.body;
}

describe("creating a facility", () => {
  it("needs a login", async () => {
    await request(app).post("/api/facilities").send(facilityInput()).expect(401);
  });

  it("takes the owner from the token, not from the request", async () => {
    const created = await add({ owner_email: "someone@else.dev", booking_count: 99 });
    expect(created.owner_email).toBe("owner@test.dev");
    expect(created.booking_count).toBe(0);
  });

  it("stores slots sorted and without repeats", async () => {
    const created = await add({ available_slots: ["19:00", "07:00", "19:00"] });
    expect(created.available_slots).toEqual(["07:00", "19:00"]);
  });

  it.each([
    [{ name: " " }, /name/i],
    [{ facility_type: "Chess" }, /sport/i],
    [{ image: "javascript:alert(1)" }, /image/i],
    [{ price_per_hour: -5 }, /price/i],
    [{ available_slots: [] }, /slot/i],
    [{ available_slots: ["25:00"] }, /slot/i],
  ])("rejects %o", async (overrides, message) => {
    const res = await owner.post("/api/facilities").send(facilityInput(overrides));
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(message);
  });
});

describe("browsing", () => {
  beforeEach(async () => {
    await add({ name: "Greenline Turf", facility_type: "Football" });
    await add({ name: "Baseline (North)", facility_type: "Tennis" });
    await add({ name: "Smash Hall", facility_type: "Badminton" });
  });

  const names = async (query) => {
    const res = await request(app).get("/api/facilities").query(query).expect(200);
    return res.body.map((f) => f.name).sort();
  };

  it("is public and keeps owner emails private", async () => {
    const res = await request(app).get("/api/facilities").expect(200);
    expect(res.body).toHaveLength(3);
    expect(res.body[0]).not.toHaveProperty("owner_email");
  });

  it("searches by name, ignoring case", async () => {
    expect(await names({ search: "LINE" })).toEqual(["Baseline (North)", "Greenline Turf"]);
  });

  it("treats regex characters in a search as plain text", async () => {
    expect(await names({ search: "(" })).toEqual(["Baseline (North)"]);
    expect(await names({ search: ".*" })).toEqual([]);
  });

  it("filters by several sports, together with a search", async () => {
    expect(await names({ type: "Tennis,Badminton" })).toEqual(["Baseline (North)", "Smash Hall"]);
    expect(await names({ type: "Tennis,Badminton", search: "smash" })).toEqual(["Smash Hall"]);
  });

  it("ignores query operators sent as objects", async () => {
    await request(app).get("/api/facilities?search[$ne]=x&type[$ne]=x").expect(200);
  });

  it("summarises each sport", async () => {
    await add({ facility_type: "Tennis", price_per_hour: 300 });
    const res = await request(app).get("/api/facilities/sports").expect(200);
    expect(res.body).toContainEqual({ type: "Tennis", count: 2, from_price: 300 });
  });
});

describe("details", () => {
  it("needs a login", async () => {
    const { _id } = await add();
    await request(app).get(`/api/facilities/${_id}`).expect(401);
    await owner.get(`/api/facilities/${_id}`).expect(200);
  });

  it.each(["not-an-id", "64b000000000000000000000"])("answers 404 for %s", async (id) => {
    await owner.get(`/api/facilities/${id}`).expect(404);
  });
});

describe("managing", () => {
  it("lists only my facilities", async () => {
    await add();
    const other = await userAgent("other@test.dev");
    expect((await owner.get("/api/facilities/mine")).body).toHaveLength(1);
    expect((await other.get("/api/facilities/mine")).body).toHaveLength(0);
  });

  it("lets the owner update, but never the owner email or booking count", async () => {
    const { _id } = await add();
    const res = await owner
      .put(`/api/facilities/${_id}`)
      .send({ ...facilityInput({ name: "New name" }), owner_email: "x@y.dev", booking_count: 50 })
      .expect(200);
    expect(res.body).toMatchObject({
      name: "New name",
      owner_email: "owner@test.dev",
      booking_count: 0,
    });
  });

  it("stops anyone else from updating or deleting", async () => {
    const { _id } = await add();
    const other = await userAgent("other@test.dev");
    await other.put(`/api/facilities/${_id}`).send(facilityInput()).expect(403);
    await other.delete(`/api/facilities/${_id}`).expect(403);
    await owner.get(`/api/facilities/${_id}`).expect(200);
  });

  it("lets the owner delete", async () => {
    const { _id } = await add();
    await owner.delete(`/api/facilities/${_id}`).expect(200);
    await owner.get(`/api/facilities/${_id}`).expect(404);
  });
});
