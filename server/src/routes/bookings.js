import { Router } from "express";
import { bookings, facilities } from "../lib/db.js";
import { HttpError } from "../lib/http-error.js";
import { bookingSchema, toObjectId } from "../lib/schemas.js";
import { hasStarted, slotsFrom, timeRange } from "../lib/slots.js";
import { verifyToken } from "../middleware/verify-token.js";

const DUPLICATE_KEY = 11000;

export const bookingsRouter = Router();
bookingsRouter.use(verifyToken);

bookingsRouter.get("/", async (req, res) => {
  const mine = await bookings
    .find({ user_email: req.userEmail })
    .sort({ booking_date: -1, time_slot: -1 })
    .toArray();
  res.json(mine);
});

bookingsRouter.post("/", async (req, res) => {
  const { facility_id, booking_date, start, hours } = bookingSchema.parse(req.body);

  const facility = await facilities.findOne({ _id: toObjectId(facility_id, "Facility") });
  if (!facility) throw new HttpError(404, "Facility not found.");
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
  const mine = { _id: toObjectId(req.params.id, "Booking"), user_email: req.userEmail };
  const booking = await bookings.findOne(mine);
  if (!booking) throw new HttpError(404, "Booking not found.");
  if (hasStarted(booking.booking_date, booking.slots[0])) {
    throw new HttpError(400, "This booking has already started, so it can't be cancelled.");
  }

  // Matching on the status makes a double click cancel, and count, only once.
  const cancelled = await bookings.findOneAndUpdate(
    { ...mine, status: "pending" },
    { $set: { status: "cancelled" } },
    { returnDocument: "after" },
  );
  if (!cancelled) throw new HttpError(400, "This booking is already cancelled.");
  await facilities.updateOne({ _id: booking.facility_id }, { $inc: { booking_count: -1 } });

  res.json(cancelled);
});
