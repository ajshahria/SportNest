import { reviews } from "./db.js";

/**
 * Adds each facility's average and number of reviews. They are counted from the
 * reviews on every read, never stored, so nothing can overwrite them and reviews
 * that change at the same moment can't throw them off.
 */
export async function withRatings(facilities) {
  const totals = await reviews
    .aggregate([
      { $match: { facility_id: { $in: facilities.map(({ _id }) => _id) } } },
      { $group: { _id: "$facility_id", stars: { $sum: "$rating" }, count: { $sum: 1 } } },
    ])
    .toArray();
  const byFacility = new Map(totals.map((total) => [String(total._id), total]));

  return facilities.map((facility) => {
    const { stars, count } = byFacility.get(String(facility._id)) ?? { count: 0 };
    return {
      ...facility,
      // One decimal. No reviews means no average, which is not the same as 0.
      average_rating: count ? Math.round((stars * 10) / count) / 10 : null,
      review_count: count,
    };
  });
}
