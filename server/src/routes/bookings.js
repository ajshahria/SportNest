import { Router } from "express";
import { ACTIVE_STATUSES, bookings, facilities } from "../lib/db.js";
import { visibleTo } from "../lib/demo.js";
import { HttpError } from "../lib/http-error.js";
import { bookingSchema, toObjectId } from "../lib/schemas.js";
import { hasStarted, slotsFrom, timeRange } from "../lib/slots.js";
import { verifyToken } from "../middleware/verify-token.js";

const DUPLICATE_KEY = 11000;

export const bookingsRouter = Router();
bookingsRouter.use(verifyToken);

bookingsRouter.get("/", async (req, res) => {
  const mine = await bookings
    .find({ user_email: req.userEmail, ...visibleTo(req.userEmail) })
    .sort({ booking_date: -1, time_slot: -1 })
    .toArray();
  res.json(mine);
});

// Bookings at the facilities I own, with the name of whoever booked.
bookingsRouter.get("/received", async (req, res) => {
  const mine = await facilities
    .find(
      { owner_email: req.userEmail, ...visibleTo(req.userEmail) },
      { projection: { _id: 1 } },
    )
    .toArray();
  const received = await bookings
    .aggregate([
      { $match: { facility_id: { $in: mine.map(({ _id }) => _id) } } },
      { $sort: { booking_date: -1, time_slot: -1 } },
      {
        $lookup: {
          from: "user",
          localField: "user_email",
          foreignField: "email",
          pipeline: [{ $project: { _id: 0, name: 1 } }],
          as: "player",
        },
      },
      // Made-up players in demo bookings have no account, so their name is stored.
      {
        $set: {
          user_name: { $ifNull: ["$user_name", { $first: "$player.name" }, "$user_email"] },
        },
      },
      { $unset: "player" },
    ])
    .toArray();
  res.json(received);
});

bookingsRouter.post("/", async (req, res) => {
  const { facility_id, booking_date, start, hours } = bookingSchema.parse(req.body);

  const facility = await facilities.findOne({
    _id: toObjectId(facility_id, "Facility"),
    ...visibleTo(req.userEmail),
  });
  if (!facility) throw new HttpError(404, "Facility not found.");
  if (req.demo && !facility.demo_user) {
    throw new HttpError(403, "Demo accounts can't book real venues. Book your demo facility instead.");
  }
  if (hasStarted(booking_date, start)) {
    throw new HttpError(400, "That time has already passed. Pick a later one.");
  }
  const slots = slotsFrom(start, hours);
  if (!slots.every((slot) => facility.available_slots.includes(slot))) {
    throw new HttpError(400, "The facility is closed for part of that time. Pick another slot.");
  }

  const booking = {
    facility_id: facility._id,
    // Copied so the booking still reads correctly if the facility changes or goes.
    facility_name: facility.name,
    facility_type: facility.facility_type,
    facility_image: facility.image,
    facility_location: facility.location,
    user_email: req.userEmail,
    booking_date,
    time_slot: timeRange(start, hours),
    slots,
    hours,
    total_price: facility.price_per_hour * hours,
    status: "pending",
    created_at: new Date(),
    ...req.demo,
  };

  try {
    await bookings.insertOne(booking);
  } catch (err) {
    if (err.code !== DUPLICATE_KEY) throw err;
    throw new HttpError(409, "That time has just been booked. Pick another slot.");
  }
  await facilities.updateOne({ _id: facility._id }, { $inc: { booking_count: 1 } });

  res.status(201).json(booking);
});

bookingsRouter.patch("/:id/cancel", async (req, res) => {
  const mine = {
    _id: toObjectId(req.params.id, "Booking"),
    user_email: req.userEmail,
    ...visibleTo(req.userEmail),
  };
  const booking = await bookings.findOne(mine);
  if (!booking) throw new HttpError(404, "Booking not found.");
  if (hasStarted(booking.booking_date, booking.slots[0])) {
    throw new HttpError(400, "This booking has already started, so it can't be cancelled.");
  }

  // Matching on the status makes a double click cancel, and count, only once.
  const cancelled = await bookings.findOneAndUpdate(
    { ...mine, status: { $in: ACTIVE_STATUSES } },
    { $set: { status: "cancelled" } },
    { returnDocument: "after" },
  );
  if (!cancelled) throw new HttpError(400, "This booking is no longer active.");
  await facilities.updateOne({ _id: booking.facility_id }, { $inc: { booking_count: -1 } });

  res.json(cancelled);
});

// The facility's owner answers a waiting booking.
const answer = (status) => async (req, res) => {
  const _id = toObjectId(req.params.id, "Booking");
  const booking = await bookings.findOne({ _id });
  const isMine =
    booking &&
    (await facilities.findOne({
      _id: booking.facility_id,
      owner_email: req.userEmail,
      ...visibleTo(req.userEmail),
    }));
  if (!isMine) throw new HttpError(404, "Booking not found.");
  if (hasStarted(booking.booking_date, booking.slots[0])) {
    throw new HttpError(400, "This booking has already started, so it can't be changed.");
  }

  // Matching on the status means a cancellation or another answer can't be overwritten.
  const answered = await bookings.findOneAndUpdate(
    { _id, status: "pending" },
    { $set: { status } },
    { returnDocument: "after" },
  );
  if (!answered) throw new HttpError(400, "This booking is no longer waiting for an answer.");
  if (status === "declined") {
    await facilities.updateOne({ _id: booking.facility_id }, { $inc: { booking_count: -1 } });
  }

  res.json(answered);
};

bookingsRouter.patch("/:id/confirm", answer("confirmed"));
bookingsRouter.patch("/:id/decline", answer("declined"));
