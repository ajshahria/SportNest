import { Router } from "express";
import { ACTIVE_STATUSES, bookings, facilities, reviews } from "../lib/db.js";
import { visibleTo } from "../lib/demo.js";
import { HttpError } from "../lib/http-error.js";
import { withRatings } from "../lib/ratings.js";
import { dateSchema, facilitySchema, toObjectId } from "../lib/schemas.js";
import { hasStarted, venueNow } from "../lib/slots.js";
import { verifyToken } from "../middleware/verify-token.js";

export const facilitiesRouter = Router();

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function firstName(name) {
  const [first] = (name ?? "").trim().split(/\s+/);
  // Some people type their email address as their name.
  return first && !first.includes("@") ? first : "A player";
}

async function findFacility(id, email) {
  const facility = await facilities.findOne({
    _id: toObjectId(id, "Facility"),
    ...visibleTo(email),
  });
  if (!facility) throw new HttpError(404, "Facility not found.");
  return facility;
}

async function findOwnFacility(id, email) {
  const facility = await findFacility(id, email);
  if (facility.owner_email !== email) {
    throw new HttpError(403, "Only the owner can change this facility.");
  }
  return facility;
}

// ?search=turf &type=Football,Tennis &featured=true
facilitiesRouter.get("/", async (req, res) => {
  const { search, type, featured } = req.query;
  const query = visibleTo();
  if (typeof search === "string" && search.trim()) {
    query.name = { $regex: escapeRegex(search.trim()), $options: "i" };
  }
  if (typeof type === "string" && type) {
    query.facility_type = { $in: type.split(",") };
  }

  // This list is public, so it leaves the owners' email addresses out.
  const cursor = facilities.find(query, { projection: { owner_email: 0 } });
  if (featured === "true") {
    cursor.sort({ booking_count: -1, _id: 1 }).limit(6);
  } else {
    cursor.sort({ _id: -1 });
  }
  res.json(await withRatings(await cursor.toArray()));
});

facilitiesRouter.get("/sports", async (req, res) => {
  const sports = await facilities
    .aggregate([
      { $match: visibleTo() },
      {
        $group: {
          _id: "$facility_type",
          count: { $sum: 1 },
          from_price: { $min: "$price_per_hour" },
        },
      },
      { $project: { _id: 0, type: "$_id", count: 1, from_price: 1 } },
    ])
    .toArray();
  res.json(sports);
});

// Everything below is private.
facilitiesRouter.use(verifyToken);

facilitiesRouter.get("/mine", async (req, res) => {
  const mine = await facilities
    .find({ owner_email: req.userEmail, ...visibleTo(req.userEmail) })
    .sort({ _id: -1 })
    .toArray();
  res.json(mine);
});

facilitiesRouter.get("/:id", async (req, res) => {
  const [facility] = await withRatings([await findFacility(req.params.id, req.userEmail)]);
  res.json(facility);
});

// Newest first. Reviewers go by their first name, and their email address stays private.
facilitiesRouter.get("/:id/reviews", async (req, res) => {
  const { _id } = await findFacility(req.params.id, req.userEmail);
  const list = await reviews
    .aggregate([
      { $match: { facility_id: _id } },
      { $sort: { created_at: -1, _id: -1 } },
      {
        $lookup: {
          from: "user",
          localField: "user_email",
          foreignField: "email",
          pipeline: [{ $project: { _id: 0, name: 1 } }],
          as: "player",
        },
      },
      {
        $project: { rating: 1, comment: 1, created_at: 1, name: { $first: "$player.name" } },
      },
    ])
    .toArray();
  res.json(list.map((review) => ({ ...review, name: firstName(review.name) })));
});

facilitiesRouter.get("/:id/availability", async (req, res) => {
  const date = dateSchema.parse(req.query.date);
  const facility = await findFacility(req.params.id, req.userEmail);
  const taken = await bookings.distinct("slots", {
    facility_id: facility._id,
    booking_date: date,
    status: { $in: ACTIVE_STATUSES },
  });

  res.json(
    facility.available_slots.map((start) => {
      if (hasStarted(date, start)) return { start, status: "past" };
      return { start, status: taken.includes(start) ? "booked" : "free" };
    }),
  );
});

facilitiesRouter.post("/", async (req, res) => {
  const facility = {
    ...facilitySchema.parse(req.body),
    owner_email: req.userEmail,
    booking_count: 0,
    created_at: new Date(),
    ...req.demo,
  };
  await facilities.insertOne(facility);
  res.status(201).json(facility);
});

facilitiesRouter.put("/:id", async (req, res) => {
  const changes = facilitySchema.parse(req.body);
  const { _id } = await findOwnFacility(req.params.id, req.userEmail);
  const updated = await facilities.findOneAndUpdate(
    { _id },
    { $set: changes },
    { returnDocument: "after" },
  );
  res.json(updated);
});

facilitiesRouter.delete("/:id", async (req, res) => {
  const { _id } = await findOwnFacility(req.params.id, req.userEmail);
  await facilities.deleteOne({ _id });
  await reviews.deleteMany({ facility_id: _id });

  // Nobody should turn up to a venue that is gone.
  const now = venueNow();
  await bookings.updateMany(
    {
      facility_id: _id,
      status: { $in: ACTIVE_STATUSES },
      $or: [
        { booking_date: { $gt: now.date } },
        { booking_date: now.date, "slots.0": { $gt: now.time } },
      ],
    },
    { $set: { status: "cancelled" } },
  );
  res.json({ ok: true });
});
