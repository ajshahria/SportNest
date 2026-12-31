import { ObjectId } from "mongodb";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { bookings, db, reviews } from "../src/lib/db.js";
import { venueNow } from "../src/lib/slots.js";
import { app, clearDatabase, request, tokenAgent } from "./helpers.js";
import { dayFromNow, facilityInput } from "./fixtures.js";

let owner;
let player;
let facility;

beforeEach(async () => {
  await clearDatabase();
  owner = await tokenAgent("owner@test.dev");
  player = await tokenAgent("player@test.dev");
  facility = (await owner.post("/api/facilities").send(facilityInput())).body;
});

/** Books through the API, then moves the booking, by default to yesterday. */
async function played(agent = player, changes = {}) {
  const { body } = await agent
    .post("/api/bookings")
    .send({ facility_id: facility._id, booking_date: dayFromNow(1), start: "17:00", hours: 1 })
    .expect(201);
  await bookings.updateOne(
    { _id: new ObjectId(body._id) },
    { $set: { booking_date: dayFromNow(-1), ...changes } },
  );
  return body._id;
}

const review = (agent, booking_id, input = {}) =>
  agent.post("/api/reviews").send({ booking_id, rating: 4, comment: "Good turf.", ...input });

/** A new player who has played here and left a rating. */
async function reviewer(email, rating) {
  const agent = await tokenAgent(email);
  // Each on a day of their own, so the bookings don't clash.
  const date = dayFromNow(-2 - (await bookings.countDocuments()));
  const { body } = await review(agent, await played(agent, { booking_date: date }), { rating });
  return { agent, id: body._id };
}

const details = async () => (await player.get(`/api/facilities/${facility._id}`).expect(200)).body;
const listed = async () =>
  (await player.get(`/api/facilities/${facility._id}/reviews`).expect(200)).body;

describe("leaving a review", () => {
  it.each(["pending", "confirmed"])("works after a %s booking has ended", async (status) => {
    const { body } = await review(player, await played(player, { status })).expect(201);
    expect(body).toMatchObject({ facility_id: facility._id, rating: 4, comment: "Good turf." });
  });

  it.each(["cancelled", "declined"])("is refused for a %s booking", async (status) => {
    const res = await review(player, await played(player, { status })).expect(400);
    expect(res.body.message).toMatch(/didn't go ahead/);
  });

  it("is refused before the game", async () => {
    const id = await played(player, { booking_date: dayFromNow(1) });
    const res = await review(player, id).expect(400);
    expect(res.body.message).toMatch(/after your game/);
  });

  it("is refused while the last hour is still being played", async () => {
    const { date, time } = venueNow();
    const id = await played(player, { booking_date: date, slots: [`${time.slice(0, 2)}:00`] });
    await review(player, id).expect(400);
    expect(await reviews.countDocuments()).toBe(0);
  });

  it("is refused for someone else's booking", async () => {
    const other = await tokenAgent("other@test.dev");
    await review(other, await played()).expect(404);
  });

  it("is refused for the facility's owner", async () => {
    const res = await review(owner, await played(owner)).expect(403);
    expect(res.body.message).toMatch(/your own facility/);
  });

  it("is refused once the facility is gone", async () => {
    const id = await played();
    await owner.delete(`/api/facilities/${facility._id}`).expect(200);
    await review(player, id).expect(404);
  });

  it("needs a login", async () => {
    await request(app).post("/api/reviews").send({}).expect(401);
  });

  it.each([
    [{ rating: 0 }, /1 to 5/],
    [{ rating: 6 }, /1 to 5/],
    [{ rating: 4.5 }, /1 to 5/],
    [{ rating: "5" }, /1 to 5/],
    [{ rating: undefined }, /1 to 5/],
    [{ comment: "x".repeat(501) }, /500/],
    [{ comment: { $ne: "" } }, /comment/i],
    [{ booking_id: { $ne: null } }, /booking/i],
  ])("rejects %o", async (input, message) => {
    const res = await review(player, await played(), input).expect(400);
    expect(res.body.message).toMatch(message);
  });

  it("doesn't need a comment", async () => {
    const { body } = await review(player, await played(), { comment: undefined }).expect(201);
    expect(body.comment).toBe("");
  });

  it("ignores a name, email or facility sent along", async () => {
    await review(player, await played(), {
      name: "Someone Else",
      user_email: "other@test.dev",
      facility_id: "64b000000000000000000000",
    }).expect(201);
    expect(await reviews.findOne({})).toMatchObject({
      user_email: "player@test.dev",
      facility_id: new ObjectId(facility._id),
    });
    expect((await listed())[0].name).toBe("Test");
  });
});

describe("one review per player and facility", () => {
  it("is refused after a second game there", async () => {
    await review(player, await played()).expect(201);
    const second = await played(player, { booking_date: dayFromNow(-3) });
    const res = await review(player, second).expect(409);
    expect(res.body.message).toMatch(/already reviewed/);
  });

  it("holds when many arrive together", async () => {
    const id = await played();
    const results = await Promise.all(Array.from({ length: 8 }, () => review(player, id)));
    expect(results.map((r) => r.status).sort()).toEqual([201, ...Array(7).fill(409)]);
    expect((await details()).review_count).toBe(1);
  });

  it("is enforced by the database", async () => {
    const same = { facility_id: new ObjectId(), user_email: "player@test.dev" };
    await reviews.insertOne({ ...same });
    await expect(reviews.insertOne({ ...same })).rejects.toMatchObject({ code: 11000 });
  });
});

describe("changing a review", () => {
  let id;
  beforeEach(async () => {
    id = (await review(player, await played())).body._id;
  });

  it("lets its author edit it", async () => {
    const res = await player
      .put(`/api/reviews/${id}`)
      .send({ rating: 2, comment: " Muddy. ", user_email: "x@y.dev" })
      .expect(200);
    expect(res.body).toMatchObject({ _id: id, rating: 2, comment: "Muddy." });
    expect(await listed()).toMatchObject([{ name: "Test", rating: 2, comment: "Muddy." }]);
  });

  it("checks an edit like a new review", async () => {
    await player.put(`/api/reviews/${id}`).send({ rating: 9 }).expect(400);
  });

  it("lets its author delete it, and review again", async () => {
    await player.delete(`/api/reviews/${id}`).expect(200);
    expect(await listed()).toEqual([]);
    await review(player, (await bookings.findOne({}))._id).expect(201);
  });

  it("is refused for anyone else, the facility's owner included", async () => {
    await owner.put(`/api/reviews/${id}`).send({ rating: 5 }).expect(404);
    await owner.delete(`/api/reviews/${id}`).expect(404);
    await request(app).delete(`/api/reviews/${id}`).expect(401);
    expect((await details()).average_rating).toBe(4);
  });
});

describe("a facility's reviews", () => {
  it("come newest first, with first names only", async () => {
    await db
      .collection("user")
      .updateOne({ email: "player@test.dev" }, { $set: { name: "  Nadia Rahman Khan" } });
    await review(player, await played()).expect(201);
    await reviewer("second@test.dev", 5);
    const body = await listed();
    expect(body.map((r) => r.name)).toEqual(["Test", "Nadia"]);
    expect(Object.keys(body[0]).sort()).toEqual(["_id", "comment", "created_at", "name", "rating"]);
  });

  it.each([null, "player@test.dev"])(
    "don't fall back to an email when the name is %s",
    async (name) => {
      await review(player, await played()).expect(201);
      await db.collection("user").updateOne({ email: "player@test.dev" }, { $set: { name } });
      expect((await listed())[0].name).toBe("A player");
    },
  );

  it("need a login, like the rest of the details", async () => {
    await request(app).get(`/api/facilities/${facility._id}/reviews`).expect(401);
  });

  it("answer 404 when the facility doesn't exist", async () => {
    await player.get("/api/facilities/64b000000000000000000000/reviews").expect(404);
  });
});

it("never sends an email address from a review endpoint", async () => {
  const created = await review(player, await played()).expect(201);
  const answers = [
    created,
    await player.get("/api/reviews/mine").expect(200),
    await player.get(`/api/facilities/${facility._id}/reviews`).expect(200),
    await player.put(`/api/reviews/${created.body._id}`).send({ rating: 3 }).expect(200),
    await player.delete(`/api/reviews/${created.body._id}`).expect(200),
  ];
  for (const { text } of answers) expect(text).not.toContain("@");
});

describe("my reviews", () => {
  const mine = async (agent = player) => (await agent.get("/api/reviews/mine").expect(200)).body;

  it("lists each finished game with the review I left there", async () => {
    const first = await played();
    const second = await played(player, { booking_date: dayFromNow(-3) });
    expect(await mine()).toEqual(
      expect.arrayContaining([
        { booking_id: first, review: null },
        { booking_id: second, review: null },
      ]),
    );
    const { body } = await review(player, first).expect(201);
    expect((await mine()).map((game) => game.review)).toEqual([body, body]);
  });

  it("leaves out every booking I can't review", async () => {
    await played(player, { status: "cancelled" });
    await played(player, { status: "declined" });
    await played(player, { booking_date: dayFromNow(2) });
    await played(owner);
    expect(await mine()).toEqual([]);
    expect(await mine(owner)).toEqual([]);
  });

  it("leaves out facilities that are gone", async () => {
    await played();
    await owner.delete(`/api/facilities/${facility._id}`).expect(200);
    expect(await mine()).toEqual([]);
  });
});

describe("the average", () => {
  const publicCard = async () => (await request(app).get("/api/facilities").expect(200)).body[0];

  it("is empty, not zero, without reviews", async () => {
    const none = { average_rating: null, review_count: 0 };
    expect(await details()).toMatchObject(none);
    expect(await publicCard()).toMatchObject(none);
  });

  it("is public, rounded to one decimal, without saying who reviewed", async () => {
    for (const [i, rating] of [5, 4, 4].entries()) await reviewer(`p${i}@test.dev`, rating);
    const card = await publicCard();
    expect(card).toMatchObject({ average_rating: 4.3, review_count: 3 });
    expect(JSON.stringify(card)).not.toContain("@");
    expect(await details()).toMatchObject({ average_rating: 4.3, review_count: 3 });
  });

  it("belongs to each facility on its own", async () => {
    await reviewer("p1@test.dev", 5);
    await owner
      .post("/api/facilities")
      .send(facilityInput({ name: "Other" }))
      .expect(201);
    expect(await publicCard()).toMatchObject({ name: "Other", review_count: 0 });
  });

  it("stays right when reviews are added, edited and deleted together", async () => {
    const editing = await reviewer("edits@test.dev", 1);
    const deleting = await reviewer("deletes@test.dev", 1);
    const adding = await Promise.all(["a@test.dev", "b@test.dev", "c@test.dev"].map(tokenAgent));
    const games = [];
    for (const [i, agent] of adding.entries()) {
      games.push(await played(agent, { booking_date: dayFromNow(-20 - i) }));
    }

    const results = await Promise.all([
      ...adding.map((agent, i) => review(agent, games[i], { rating: 3 })),
      editing.agent.put(`/api/reviews/${editing.id}`).send({ rating: 5 }),
      deleting.agent.delete(`/api/reviews/${deleting.id}`),
    ]);
    expect(results.map((r) => r.status)).toEqual([201, 201, 201, 200, 200]);
    expect(await details()).toMatchObject({ average_rating: 3.5, review_count: 4 });
  });
});

describe("owners", () => {
  const fake = { average_rating: 5, review_count: 900 };

  it("can't set a rating while adding a facility", async () => {
    const { body } = await owner
      .post("/api/facilities")
      .send({ ...facilityInput(), ...fake })
      .expect(201);
    const seen = (await owner.get(`/api/facilities/${body._id}`)).body;
    expect(seen).toMatchObject({ average_rating: null, review_count: 0 });
  });

  it("can't change or reset it while editing", async () => {
    await review(player, await played(), { rating: 2 }).expect(201);
    await owner
      .put(`/api/facilities/${facility._id}`)
      .send({ ...facilityInput(), ...fake })
      .expect(200);
    expect(await details()).toMatchObject({ average_rating: 2, review_count: 1 });
  });

  it("remove the reviews by deleting the facility", async () => {
    await review(player, await played()).expect(201);
    await owner.delete(`/api/facilities/${facility._id}`).expect(200);
    expect(await reviews.countDocuments()).toBe(0);
  });

  it("leave no review behind when one arrives during the deletion", async () => {
    const id = await played();
    const insertOne = reviews.insertOne.bind(reviews);
    // The facility goes after the review has passed its checks, but before it is saved.
    vi.spyOn(reviews, "insertOne").mockImplementationOnce(async (review) => {
      await owner.delete(`/api/facilities/${facility._id}`).expect(200);
      return insertOne(review);
    });
    await review(player, id).expect(404);
    expect(await reviews.countDocuments()).toBe(0);
  });
});
