import { beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/config.js";
import { bookings, client, db, facilities, reviews } from "../src/lib/db.js";
import { venueNow } from "../src/lib/slots.js";
import { app, clearDatabase, logIn, request, signUp, userAgent } from "./helpers.js";
import { dayFromNow, facilityInput } from "./fixtures.js";

const DAY = 24 * 60 * 60 * 1000;
const tomorrow = dayFromNow(1);

beforeEach(clearDatabase);

/** An agent with a fresh demo account, holding the session and the API token. */
async function demoAgent() {
  const agent = request.agent(app);
  await agent.post("/api/demo").expect(201);
  await agent.post("/api/jwt").expect(200);
  const { body } = await agent.get("/api/auth/get-session").expect(200);
  agent.email = body.user.email;
  return agent;
}

const mine = async (agent) => (await agent.get("/api/facilities/mine").expect(200)).body;
const received = async (agent) => (await agent.get("/api/bookings/received").expect(200)).body;
const myBookings = async (agent) => (await agent.get("/api/bookings").expect(200)).body;

const book = (agent, facility_id, overrides) =>
  agent
    .post("/api/bookings")
    .send({ facility_id, booking_date: tomorrow, start: "17:00", hours: 1, ...overrides });

async function realFacility(overrides) {
  const owner = await userAgent("owner@test.dev");
  const { body } = await owner.post("/api/facilities").send(facilityInput(overrides)).expect(201);
  return { owner, facility: body };
}

describe("starting a demo", () => {
  it("logs in with one request and reveals no password", async () => {
    const agent = request.agent(app);
    const res = await agent.post("/api/demo").expect(201);
    expect(res.body).toEqual({ ok: true });

    const { body } = await agent.get("/api/auth/get-session").expect(200);
    expect(body.user.email).toMatch(/^visitor-[\w-]+@demo\.sportnest\.example$/);
    expect(await db.collection("account").countDocuments()).toBe(0);
  });

  it("ends after 24 hours, session included", async () => {
    const agent = await demoAgent();
    const { body } = await agent.get("/api/auth/get-session");
    const left = new Date(body.user.demo_expires_at) - Date.now();
    expect(left).toBeGreaterThan(DAY - 60_000);
    expect(left).toBeLessThanOrEqual(DAY);
    expect(body.session.expiresAt).toBe(body.user.demo_expires_at);
  });

  it("gives an owner something to answer", async () => {
    const agent = await demoAgent();
    expect((await mine(agent)).length).toBeGreaterThan(0);

    const all = await received(agent);
    const { date } = venueNow();
    const waiting = all.filter((b) => b.status === "pending" && b.booking_date > date);
    expect(waiting.length).toBeGreaterThan(1);
    expect(all.some((b) => b.status === "confirmed" && b.booking_date > date)).toBe(true);
    expect(all.some((b) => b.status === "confirmed" && b.booking_date < date)).toBe(true);
    for (const { user_name, user_email } of all) {
      expect(user_name).toMatch(/^[A-Z]\w+ [A-Z]\w+$/);
      expect(user_email).toMatch(/\.example$/);
    }

    await agent.patch(`/api/bookings/${waiting[0]._id}/confirm`).expect(200);
    await agent.patch(`/api/bookings/${waiting[1]._id}/decline`).expect(200);
  });

  it("gives the visitor bookings of their own, at a place they can open", async () => {
    const agent = await demoAgent();
    const own = await myBookings(agent);
    expect(own.length).toBeGreaterThan(0);
    await agent.get(`/api/facilities/${own[0].facility_id}`).expect(200);
  });

  it("stores bookings that look like ones made on the site", async () => {
    const agent = await demoAgent();
    for (const facility of await facilities.find().toArray()) {
      const active = await bookings.countDocuments({
        facility_id: facility._id,
        status: { $in: ["pending", "confirmed"] },
      });
      expect(facility.booking_count).toBe(active);
    }
    const [facility] = await mine(agent);
    const made = (await book(agent, facility._id, { booking_date: dayFromNow(9) })).body;
    const keys = Object.keys(made).sort();
    for (const booking of await bookings.find().toArray()) {
      expect(
        Object.keys(booking)
          .filter((key) => key !== "user_name")
          .sort(),
      ).toEqual(keys);
      expect(booking.slots).toHaveLength(booking.hours);
    }
  });

  it("keeps an existing login instead of replacing it", async () => {
    const real = await userAgent("a@test.dev");
    await real.post("/api/demo").expect(200);
    expect((await real.get("/api/auth/get-session")).body.user.email).toBe("a@test.dev");

    const demo = await demoAgent();
    await demo.post("/api/demo").expect(200);
    expect(await db.collection("user").countDocuments()).toBe(2);
  });

  it("can't be reached through the auth routes", async () => {
    for (const path of ["start-demo", "demo", "demo/start-demo", "startDemo"]) {
      await request(app)
        .post(`/api/auth/${path}`)
        .set("Origin", "http://localhost:3000")
        .send({})
        .expect(404);
    }
    expect(await db.collection("user").countDocuments()).toBe(0);
  });
});

describe("demo data stays private", () => {
  it("is missing from the public list, the featured list and the sports counts", async () => {
    const demo = await demoAgent();
    await demo
      .post("/api/facilities")
      .send(facilityInput({ name: "Added by a demo" }))
      .expect(201);
    for (const path of ["", "?featured=true", "?search=demo", "/sports"]) {
      expect((await request(app).get(`/api/facilities${path}`).expect(200)).body).toEqual([]);
      expect((await demo.get(`/api/facilities${path}`).expect(200)).body).toEqual([]);
    }
  });

  it("stays private after the visitor edits it", async () => {
    const demo = await demoAgent();
    const [{ _id }] = await mine(demo);
    const changes = {
      ...facilityInput({ name: "Edited" }),
      demo_user: null,
      demo_expires_at: null,
    };
    const { body } = await demo.put(`/api/facilities/${_id}`).send(changes).expect(200);
    expect(body.name).toBe("Edited");
    expect(body.demo_user).toBe(demo.email);
    expect((await request(app).get("/api/facilities")).body).toEqual([]);
  });

  it("can't be opened, booked, changed or deleted by anyone else", async () => {
    const demo = await demoAgent();
    const { body: added } = await demo.post("/api/facilities").send(facilityInput()).expect(201);
    const seeded = await facilities.find({ demo_user: demo.email }).toArray();
    const ids = [added._id, ...seeded.map(({ _id }) => _id)];

    for (const other of [await userAgent("real@test.dev"), await demoAgent()]) {
      for (const id of ids) {
        await other.get(`/api/facilities/${id}`).expect(404);
        await other.get(`/api/facilities/${id}/availability?date=${tomorrow}`).expect(404);
        await other.put(`/api/facilities/${id}`).send(facilityInput()).expect(404);
        await other.delete(`/api/facilities/${id}`).expect(404);
        await book(other, id).expect(404);
      }
    }
  });

  it("gives every visitor an account of their own", async () => {
    const [a, b] = [await demoAgent(), await demoAgent()];
    expect(a.email).not.toBe(b.email);
    const ids = async (agent) => (await received(agent)).map(({ _id }) => _id);
    const idsOfB = await ids(b);
    expect((await ids(a)).some((id) => idsOfB.includes(id))).toBe(false);
  });

  it("stays hidden from someone who registers a made-up person's email", async () => {
    await demoAgent();
    const { user_email } = await bookings.findOne({ user_name: { $exists: true } });
    const { owner_email } = await facilities.findOne({ owner_email: /@venue/ });
    for (const email of [user_email, owner_email]) {
      const impostor = await userAgent(email);
      expect(await myBookings(impostor)).toEqual([]);
      expect(await mine(impostor)).toEqual([]);
      expect(await received(impostor)).toEqual([]);
      const booking = await bookings.findOne({ user_email: email });
      if (booking) await impostor.patch(`/api/bookings/${booking._id}/cancel`).expect(404);
    }
    // Their real name must not replace the made-up one either.
    const names = (await received(await demoAgent())).map(({ user_name }) => user_name);
    expect(names).not.toContain("Test Player");
  });
});

describe("reviews in a demo", () => {
  const reviewable = async (agent) => (await agent.get("/api/reviews/mine").expect(200)).body;

  it("lets the visitor review their past game and see the result", async () => {
    const demo = await demoAgent();
    const [{ booking_id }] = await reviewable(demo);
    const { body } = await demo.post("/api/reviews").send({ booking_id, rating: 5 }).expect(201);

    const facility = (await demo.get(`/api/facilities/${body.facility_id}`).expect(200)).body;
    expect(facility).toMatchObject({ average_rating: 5, review_count: 1 });
    const listed = await demo.get(`/api/facilities/${body.facility_id}/reviews`).expect(200);
    expect(listed.body).toMatchObject([{ rating: 5, name: "Demo" }]);
    expect((await reviewable(demo))[0].review).toMatchObject({ rating: 5 });
  });

  it("hides them from everyone else", async () => {
    await demoAgent();
    const ids = await facilities.distinct("_id");
    for (const other of [await userAgent("real@test.dev"), await demoAgent()]) {
      for (const id of ids) await other.get(`/api/facilities/${id}/reviews`).expect(404);
    }
  });

  it("can't be written by someone who registers a made-up player's email", async () => {
    await demoAgent();
    const { _id, user_email } = await bookings.findOne({
      user_name: { $exists: true },
      booking_date: { $lt: venueNow().date },
    });
    const impostor = await userAgent(user_email);
    expect(await reviewable(impostor)).toEqual([]);
    await impostor.post("/api/reviews").send({ booking_id: _id, rating: 1 }).expect(404);
    expect(await reviews.countDocuments()).toBe(0);
  });
});

describe("what a demo account can't do", () => {
  it("hold hours at a real facility", async () => {
    const { facility } = await realFacility();
    const demo = await demoAgent();
    await demo.get(`/api/facilities/${facility._id}`).expect(200);

    const res = await book(demo, facility._id).expect(403);
    expect(res.body.message).toMatch(/demo/i);

    const player = await userAgent("player@test.dev");
    await book(player, facility._id).expect(201);
  });

  it("upload images", async () => {
    config.imgbbKey = "test-key";
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const demo = await demoAgent();
    const res = await demo.post("/api/uploads").type("image/png").send(Buffer.from("x"));
    vi.unstubAllGlobals();
    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/paste an image link/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("change when it ends", async () => {
    const demo = await demoAgent();
    await demo
      .post("/api/auth/update-user")
      .set("Origin", "http://localhost:3000")
      .send({ demo_expires_at: "2999-01-01T00:00:00.000Z" })
      .expect(400);
  });

  it("get an API token that outlives it", async () => {
    const demo = await demoAgent();
    const soon = new Date(Date.now() + 5 * 60_000);
    await db
      .collection("user")
      .updateOne({ email: demo.email }, { $set: { demo_expires_at: soon } });
    const res = await demo.post("/api/jwt").expect(200);
    const maxAge = Number(/sportnest_token=.*?Max-Age=(\d+)/.exec(res.headers["set-cookie"])[1]);
    expect(maxAge).toBeLessThanOrEqual(5 * 60);

    const past = new Date(Date.now() - 1000);
    await db
      .collection("user")
      .updateOne({ email: demo.email }, { $set: { demo_expires_at: past } });
    await demo.post("/api/jwt").expect(401);
  });
});

it("still protects hours at demo facilities from double booking", async () => {
  const demo = await demoAgent();
  const [{ _id }] = await mine(demo);
  const results = await Promise.all(
    Array.from({ length: 6 }, () => book(demo, _id, { booking_date: dayFromNow(9) })),
  );
  expect(results.map((r) => r.status).sort()).toEqual([201, ...Array(5).fill(409)]);
});

describe("clean-up", () => {
  const collections = ["user", "session", "account", "facilities", "bookings", "reviews"];
  const snapshot = async (filter = {}) =>
    Object.fromEntries(
      await Promise.all(
        collections.map(async (name) => [
          name,
          await db.collection(name).find(filter).sort({ _id: 1 }).toArray(),
        ]),
      ),
    );
  const count = (snap) => Object.values(snap).flat().length;

  it("removes everything of an expired demo and nothing else", async () => {
    const { owner, facility } = await realFacility();
    const player = await userAgent("player@test.dev");
    await book(player, facility._id).expect(201);
    await book(owner, facility._id, { start: "19:00" }).expect(201);
    // Real data that is long past must survive as well.
    const longAgo = new Date("2001-01-01");
    await bookings.updateMany({}, { $set: { created_at: longAgo, booking_date: "2001-01-01" } });
    await facilities.updateMany({}, { $set: { created_at: longAgo } });
    await db.collection("session").updateMany({}, { $set: { expiresAt: longAgo } });
    const played = await bookings.findOne({ user_email: "player@test.dev" });
    await player.post("/api/reviews").send({ booking_id: played._id, rating: 4 }).expect(201);
    const real = await snapshot();

    const expired = await demoAgent();
    await expired.post("/api/facilities").send(facilityInput()).expect(201);
    const [own] = await mine(expired);
    await book(expired, own._id).expect(201);
    const [{ booking_id }] = (await expired.get("/api/reviews/mine").expect(200)).body;
    await expired.post("/api/reviews").send({ booking_id, rating: 5 }).expect(201);
    const isDemo = { demo_expires_at: { $exists: true } };
    const demoBefore = await snapshot(isDemo);
    // Nothing the demo made may lack the marker, or it would stay for ever.
    expect(count(await snapshot())).toBe(count(real) + count(demoBefore));
    for (const name of collections) {
      await db.collection(name).updateMany(isDemo, { $set: { demo_expires_at: longAgo } });
    }

    const active = await demoAgent();
    const activeData = await snapshot({ demo_expires_at: { $gt: new Date() } });

    // MongoDB looks for expired documents once a minute. Every second will do here.
    const admin = client.db("admin");
    await admin.command({ setParameter: 1, ttlMonitorSleepSecs: 1 });
    const isExpired = { demo_expires_at: { $lte: new Date() } };
    await vi.waitFor(async () => expect(count(await snapshot(isExpired))).toBe(0), {
      timeout: 20_000,
      interval: 200,
    });

    expect(await snapshot({ demo_expires_at: { $exists: false } })).toEqual(real);
    expect(await snapshot(isDemo)).toEqual(activeData);
    await active.get("/api/bookings").expect(200);
    await expired.post("/api/jwt").expect(401);
  }, 30_000);

  it("only ever expires by a field that real data can't have", async () => {
    for (const name of collections) {
      const indexes = await db
        .collection(name)
        .indexes()
        .catch(() => []);
      for (const index of indexes.filter((i) => "expireAfterSeconds" in i)) {
        expect(index.key).toEqual({ demo_expires_at: 1 });
      }
    }

    const marks = { demo_user: "x@y.dev", demo_expires_at: "2001-01-01T00:00:00.000Z" };
    await request(app)
      .post("/api/auth/sign-up/email")
      .set("Origin", "http://localhost:3000")
      .send({ name: "A", email: "sneaky@test.dev", password: "Secret1", ...marks });
    const { owner, facility } = await realFacility(marks);
    await owner.put(`/api/facilities/${facility._id}`).send(facilityInput(marks)).expect(200);
    await book(owner, facility._id, marks).expect(201);
    await owner
      .post("/api/auth/update-user")
      .set("Origin", "http://localhost:3000")
      .send({ name: "B", ...marks });

    for (const documents of Object.values(await snapshot())) {
      for (const document of documents) {
        expect(document.demo_user).toBeUndefined();
        expect(document.demo_expires_at ?? null).toBeNull();
      }
    }
  });
});

describe("limits", () => {
  const start = (address) => {
    const req = request(app).post("/api/demo");
    return address ? req.set("x-vercel-forwarded-for", address) : req;
  };

  it("lets one address start ten demos an hour, even all at once", async () => {
    const results = await Promise.all(Array.from({ length: 14 }, () => start("203.0.113.1")));
    const statuses = results.map((r) => r.status).sort();
    expect(statuses).toEqual([...Array(10).fill(201), ...Array(4).fill(429)]);
    expect(await db.collection("user").countDocuments()).toBe(10);
    expect(results.find((r) => r.status === 429).body.message).toMatch(/try again/i);
    await start("203.0.113.2").expect(201);
  });

  it("caps all addresses together", async () => {
    await start("203.0.113.1").expect(201);
    await db.collection("demo_limits").updateMany({ _id: /^all/ }, { $set: { count: 100 } });
    await start("203.0.113.2").expect(429);
  });

  it("forgets the counts later", async () => {
    await start("203.0.113.1").expect(201);
    const counts = await db.collection("demo_limits").find().toArray();
    expect(counts).toHaveLength(2);
    for (const { expires_at } of counts) {
      expect(expires_at.getTime()).toBeGreaterThan(Date.now());
      expect(expires_at.getTime()).toBeLessThanOrEqual(Date.now() + 60 * 60 * 1000);
    }
    const indexes = await db.collection("demo_limits").indexes();
    expect(indexes.find((i) => "expireAfterSeconds" in i).key).toEqual({ expires_at: 1 });
  });
});

it("leaves normal accounts as they were", async () => {
  const res = await signUp("a@test.dev").expect(200);
  expect(Object.keys(res.body.user)).not.toContain("demo_user");
  const agent = request.agent(app);
  await logIn(agent, "a@test.dev").expect(200);
  const { body } = await agent.get("/api/auth/get-session");
  expect(body.user.demo_expires_at ?? null).toBeNull();
  const week = new Date(body.session.expiresAt) - Date.now();
  expect(week).toBeGreaterThan(6 * DAY);
});
