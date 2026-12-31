import { MongoClient } from "mongodb";
import { config } from "../config.js";

export const client = new MongoClient(config.mongoUri, {
  serverSelectionTimeoutMS: 8000,
});
export const db = client.db();

export const facilities = db.collection("facilities");
export const bookings = db.collection("bookings");

export async function ensureIndexes() {
  await Promise.all([
    facilities.createIndex({ facility_type: 1 }),
    facilities.createIndex({ owner_email: 1 }),
    bookings.createIndex({ user_email: 1, booking_date: -1 }),
    // `slots` is an array, so this index holds one entry per booked hour. Two
    // active bookings can never share an hour, even when they arrive together.
    bookings.createIndex(
      { facility_id: 1, booking_date: 1, slots: 1 },
      {
        name: "no_double_booking",
        unique: true,
        partialFilterExpression: { status: "pending" },
      },
    ),
  ]);
}
