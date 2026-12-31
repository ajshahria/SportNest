import { Router } from "express";
import { ACTIVE_STATUSES, DUPLICATE_KEY, bookings, facilities, reviews } from "../lib/db.js";
import { visibleTo } from "../lib/demo.js";
import { HttpError } from "../lib/http-error.js";
import { newReviewSchema, reviewSchema, toObjectId } from "../lib/schemas.js";
import { hasEnded, venueNow } from "../lib/slots.js";
import { verifyToken } from "../middleware/verify-token.js";

export const reviewsRouter = Router();
reviewsRouter.use(verifyToken);

// Reviews are stored with their author's email address. No answer includes it.
const projection = { user_email: 0, demo_user: 0 };

// Every finished game I can review, with the review I left at that facility, if any.
reviewsRouter.get("/mine", async (req, res) => {
  const played = await bookings
    .find({
      user_email: req.userEmail,
      ...visibleTo(req.userEmail),
      status: { $in: ACTIVE_STATUSES },
      booking_date: { $lte: venueNow().date },
    })
    .toArray();
  const finished = played.filter(({ booking_date, slots }) => hasEnded(booking_date, slots));

  const ids = finished.map(({ facility_id }) => facility_id);
  const [open, mine] = await Promise.all([
    facilities.distinct("_id", { _id: { $in: ids }, owner_email: { $ne: req.userEmail } }),
    reviews
      .find({ facility_id: { $in: ids }, user_email: req.userEmail }, { projection })
      .toArray(),
  ]);

  res.json(
    finished
      .filter(({ facility_id }) => open.some((id) => id.equals(facility_id)))
      .map(({ _id, facility_id }) => ({
        booking_id: _id,
        review: mine.find((review) => review.facility_id.equals(facility_id)) ?? null,
      })),
  );
});

reviewsRouter.post("/", async (req, res) => {
  const { booking_id, ...input } = newReviewSchema.parse(req.body);

  const booking = await bookings.findOne({
    _id: toObjectId(booking_id, "Booking"),
    user_email: req.userEmail,
    ...visibleTo(req.userEmail),
  });
  if (!booking) throw new HttpError(404, "Booking not found.");
  if (!ACTIVE_STATUSES.includes(booking.status)) {
    throw new HttpError(400, "This booking didn't go ahead, so it can't be reviewed.");
  }
  if (!hasEnded(booking.booking_date, booking.slots)) {
    throw new HttpError(400, "You can leave a review after your game has ended.");
  }

  const _id = booking.facility_id;
  const facility = await facilities.findOne({ _id });
  if (!facility) throw new HttpError(404, "This facility isn't listed any more.");
  if (facility.owner_email === req.userEmail) {
    throw new HttpError(403, "You can't review your own facility.");
  }

  const review = { facility_id: _id, ...input, created_at: new Date() };
  let insertedId;
  try {
    ({ insertedId } = await reviews.insertOne({
      ...review,
      user_email: req.userEmail,
      ...req.demo,
    }));
  } catch (err) {
    if (err.code !== DUPLICATE_KEY) throw err;
    throw new HttpError(409, "You've already reviewed this facility. Edit that review instead.");
  }

  // The owner may have deleted the facility, and its reviews, just before the insert.
  if (!(await facilities.findOne({ _id }, { projection: { _id: 1 } }))) {
    await reviews.deleteOne({ _id: insertedId });
    throw new HttpError(404, "This facility isn't listed any more.");
  }

  res.status(201).json({ _id: insertedId, ...review });
});

reviewsRouter.put("/:id", async (req, res) => {
  const changes = reviewSchema.parse(req.body);
  const updated = await reviews.findOneAndUpdate(
    { _id: toObjectId(req.params.id, "Review"), user_email: req.userEmail },
    { $set: changes },
    { returnDocument: "after", projection },
  );
  if (!updated) throw new HttpError(404, "Review not found.");
  res.json(updated);
});

reviewsRouter.delete("/:id", async (req, res) => {
  const { deletedCount } = await reviews.deleteOne({
    _id: toObjectId(req.params.id, "Review"),
    user_email: req.userEmail,
  });
  if (!deletedCount) throw new HttpError(404, "Review not found.");
  res.json({ ok: true });
});
