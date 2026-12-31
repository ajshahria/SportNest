import { ObjectId } from "mongodb";
import { z } from "zod";
import { HttpError } from "./http-error.js";

export const SPORTS = ["Football", "Badminton", "Swimming", "Tennis", "Basketball", "Cricket"];

const slot = z
  .string("Choose at least one time slot.")
  .regex(/^([01]\d|2[0-3]):00$/, "Time slots must start on the hour.");

const text = (label, min, max) =>
  z
    .string(`${label} is required.`)
    .trim()
    .min(min, min > 1 ? `${label} needs at least ${min} characters.` : `${label} is required.`)
    .max(max, `${label} can have at most ${max} characters.`);

export const facilitySchema = z.object({
  name: text("Facility name", 1, 80),
  facility_type: z.enum(SPORTS, "Choose a sport from the list."),
  image: z.url({ protocol: /^https?$/, error: "Add an image or a valid image link." }),
  location: text("Location", 1, 120),
  price_per_hour: z
    .number("Price per hour must be a number.")
    .positive("Price per hour must be more than 0.")
    .max(1_000_000, "Price per hour is too high."),
  capacity: z
    .number("Capacity must be a number.")
    .int("Capacity must be a whole number.")
    .positive("Capacity must be at least 1.")
    .max(100_000, "Capacity is too high."),
  available_slots: z
    .array(slot, "Choose at least one time slot.")
    .min(1, "Choose at least one time slot.")
    .transform((slots) => [...new Set(slots)].sort()),
  description: text("Description", 20, 1500),
});

export const dateSchema = z.iso.date("Choose a valid date.");

export const bookingSchema = z.object({
  facility_id: z.string("Choose a facility."),
  booking_date: dateSchema,
  start: slot,
  hours: z
    .number("Choose how many hours.")
    .int("Bookings are made in whole hours.")
    .min(1, "Book at least one hour.")
    .max(24, "Book at most one day."),
});

export const reviewSchema = z.object({
  rating: z.literal([1, 2, 3, 4, 5], "Choose from 1 to 5 stars."),
  comment: z
    .string("Your comment must be text.")
    .trim()
    .max(500, "Your comment can have at most 500 characters.")
    .default(""),
});

export const newReviewSchema = reviewSchema.extend({
  booking_id: z.string("Choose a booking to review."),
});

/** Turns an id from a URL or body into an ObjectId, or answers 404. */
export function toObjectId(id, what) {
  if (!ObjectId.isValid(id)) throw new HttpError(404, `${what} not found.`);
  return new ObjectId(id);
}
