import { MongoClient } from "mongodb";
import { config } from "../config.js";

export const client = new MongoClient(config.mongoUri, {
  serverSelectionTimeoutMS: 8000,
});
export const db = client.db();

export const facilities = db.collection("facilities");
export const bookings = db.collection("bookings");
export const demoLimits = db.collection("demo_limits");
export const reviews = db.collection("reviews");

/** The code MongoDB gives an insert that a unique index turned away. */
export const DUPLICATE_KEY = 11000;

/** Bookings that hold their hours: waiting for the owner, or accepted. */
export const ACTIVE_STATUSES = ["pending", "confirmed"];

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
        name: "one_active_booking_per_hour",
        unique: true,
        partialFilterExpression: { status: { $in: ACTIVE_STATUSES } },
      },
    ),
    // MongoDB deletes a document once the date in this field has passed. Only demo
    // data has the field, so nothing else can ever be deleted this way.
    ...["user", "session", "facilities", "bookings", "reviews"].map((name) =>
      db.collection(name).createIndex({ demo_expires_at: 1 }, { expireAfterSeconds: 0 }),
    ),
    demoLimits.createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 }),
    // One review per player and facility, so a regular counts once in the average.
    reviews.createIndex({ facility_id: 1, user_email: 1 }, { unique: true }),
  ]);

  // The first version of that index only covered waiting bookings. It goes last,
  // so the hours are never left unprotected.
  const indexes = await bookings.indexes();
  if (indexes.some(({ name }) => name === "no_double_booking")) {
    await bookings.dropIndex("no_double_booking").catch((err) => {
      // Another instance starting at the same time may have dropped it already.
      if (err.codeName !== "IndexNotFound") throw err;
    });
  }
}
