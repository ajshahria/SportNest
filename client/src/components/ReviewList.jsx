import { formatDay } from "../lib/venue-time.js";
import { useReviews } from "../lib/queries.js";
import { LoadError } from "./Message.jsx";
import { Spinner } from "./Spinner.jsx";
import { Stars } from "./Stars.jsx";

export function ReviewList({ facilityId }) {
  const { data, isPending, error, refetch } = useReviews(facilityId);
  return (
    <section className="mt-12">
      <h2 className="subheading mb-4">Reviews{data?.length > 0 && ` (${data.length})`}</h2>
      {isPending ? (
        <Spinner label="Loading reviews" className="min-h-40" />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : data.length === 0 ? (
        <p className="text-muted">
          No reviews yet. Players can leave one from My Bookings after their game.
        </p>
      ) : (
        <ul className="grid items-start gap-4 md:grid-cols-2">
          {data.map(({ _id, name, rating, comment, created_at }) => (
            <li key={_id} className="rounded border border-line bg-panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <h3 className="font-semibold wrap-anywhere">{name}</h3>
                <Stars rating={rating} />
              </div>
              <p className="text-sm text-muted">{formatDay(created_at)}</p>
              {comment && (
                <p className="mt-3 leading-relaxed wrap-anywhere whitespace-pre-line">{comment}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
