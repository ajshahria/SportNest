import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { BookingList, BookingRow, isUpcoming } from "../components/BookingRow.jsx";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { LoadError, Message } from "../components/Message.jsx";
import { ReviewActions } from "../components/ReviewActions.jsx";
import { Spinner } from "../components/Spinner.jsx";
import { Stars } from "../components/Stars.jsx";
import { formatDate, formatTimeSlot } from "../lib/format.js";
import { useCancelBooking, useMyBookings, useMyReviews } from "../lib/queries.js";

export default function MyBookings() {
  const { data, isPending, error, refetch } = useMyBookings();
  const reviews = useMyReviews();
  const [cancelling, setCancelling] = useState(null);
  const cancelBooking = useCancelBooking();

  function handleCancel() {
    cancelBooking.mutate(cancelling._id, {
      onSuccess: () => toast.success("Your booking is cancelled."),
      onError: (err) => toast.error(err.message),
      onSettled: () => setCancelling(null),
    });
  }

  // The API sends the latest date first. Upcoming games read better soonest first.
  const upcoming = data?.filter(isUpcoming).reverse();
  const earlier = data?.filter((booking) => !isUpcoming(booking));

  return (
    <div className="shell py-12 md:py-16">
      <title>My bookings | SportNest</title>
      <h1 className="heading">My bookings</h1>
      <p className="mt-3 mb-10 text-lg text-muted">
        Your hours are held while a booking is pending. You can cancel any time before the start,
        and leave a review once you've played.
      </p>

      {isPending ? (
        <Spinner label="Loading your bookings" />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : data.length === 0 ? (
        <Message
          title="No bookings yet"
          action={
            <Link to="/facilities" className="btn btn-primary">
              Find a facility
            </Link>
          }
        >
          Book a court and it will show up here.
        </Message>
      ) : (
        <div className="grid gap-12">
          <BookingList title="Upcoming" bookings={upcoming}>
            {(booking) => (
              <BookingRow key={booking._id} booking={booking} info={booking.facility_location}>
                <button
                  type="button"
                  className="btn btn-outline"
                  aria-label={`Cancel booking at ${booking.facility_name}`}
                  onClick={() => setCancelling(booking)}
                >
                  Cancel Booking
                </button>
              </BookingRow>
            )}
          </BookingList>
          <BookingList title="Past, declined and cancelled" bookings={earlier}>
            {(booking) => (
              <EarlierBooking
                key={booking._id}
                booking={booking}
                game={reviews.data?.find((game) => game.booking_id === booking._id)}
              />
            )}
          </BookingList>
          {reviews.error && <LoadError error={reviews.error} onRetry={reviews.refetch} />}
        </div>
      )}

      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          confirmLabel={cancelBooking.isPending ? "Cancelling…" : "Cancel booking"}
          cancelLabel="Keep it"
          busy={cancelBooking.isPending}
          onConfirm={handleCancel}
          onClose={() => setCancelling(null)}
        >
          {cancelling.facility_name}, {formatDate(cancelling.booking_date)},{" "}
          {formatTimeSlot(cancelling.time_slot)}. The time opens up for other players.
        </ConfirmDialog>
      )}
    </div>
  );
}

/** The API lists a `game` for each booking that can be reviewed, so others get no buttons. */
function EarlierBooking({ booking, game }) {
  const review = game?.review;
  return (
    <BookingRow
      booking={booking}
      info={booking.facility_location}
      note={
        review && (
          <>
            <p className="flex flex-wrap items-center gap-x-2">
              <span className="text-sm text-muted">Your review</span>
              <Stars rating={review.rating} />
            </p>
            {review.comment && <p className="mt-1 line-clamp-2 wrap-anywhere">{review.comment}</p>}
          </>
        )
      }
    >
      {game && <ReviewActions booking={booking} review={review} />}
    </BookingRow>
  );
}
