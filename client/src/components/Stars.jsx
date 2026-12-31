import { Star } from "lucide-react";
import { plural } from "../lib/format.js";

const filled = "fill-current text-flag-text";
const empty = "text-field-line";

/** One reviewer's rating, as five stars. */
export function Stars({ rating }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={17} className={star <= rating ? filled : empty} aria-hidden="true" />
      ))}
    </span>
  );
}

/** A facility's average, or a plain note while nobody has reviewed it. */
export function Rating({ facility }) {
  const { average_rating, review_count } = facility;
  if (!review_count) return "No reviews yet";
  return (
    <>
      <span className="font-semibold text-ink">
        <span className="sr-only">Rated </span>
        {average_rating.toFixed(1)}
        <span className="sr-only"> out of 5</span>
      </span>{" "}
      ({plural(review_count, "review")})
    </>
  );
}

/** The star in front of an average: filled once there is one. */
export function RatingIcon({ facility, size }) {
  return (
    <Star
      size={size}
      className={`shrink-0 ${facility.review_count ? filled : ""}`}
      aria-hidden="true"
    />
  );
}

/**
 * Five radio buttons drawn as stars, so the arrow keys and screen readers work
 * without extra code. `register` is what react-hook-form returns for the field.
 */
export function StarInput({ value, register, error }) {
  return (
    <fieldset aria-describedby={error ? "stars-error" : undefined}>
      <legend className="font-semibold">Your rating</legend>
      <div className="mt-1 -ml-2.5 flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <label key={star} className="cursor-pointer">
            <input
              type="radio"
              value={star}
              aria-label={plural(star, "star")}
              className="peer sr-only"
              {...register}
            />
            <span className="grid size-11 place-items-center rounded peer-focus-visible:outline-3 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-flag">
              <Star
                size={28}
                className={`transition-colors ${star <= value ? filled : `${empty} hover:text-ink`}`}
                aria-hidden="true"
              />
            </span>
          </label>
        ))}
        <span className="ml-2 text-muted" aria-hidden="true">
          {value > 0 && `${value} of 5`}
        </span>
      </div>
      {error && (
        <p id="stars-error" className="mt-1.5 text-sm font-medium text-flag-text">
          {error.message}
        </p>
      )}
    </fieldset>
  );
}
