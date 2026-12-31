import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { BookingList, BookingRow, isUpcoming } from "../components/BookingRow.jsx";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { LoadError, Message } from "../components/Message.jsx";
import { Spinner } from "../components/Spinner.jsx";
import { formatDate, formatPrice, formatTimeSlot } from "../lib/format.js";
import { useAnswerBooking, useReceivedBookings } from "../lib/queries.js";
import { venueNow } from "../lib/venue-time.js";

export default function BookingRequests() {
  const { data, isPending, error, refetch } = useReceivedBookings();
  const [declining, setDeclining] = useState(null);
  const answer = useAnswerBooking();

  function send(booking, decision, message) {
    answer.mutate(
      { id: booking._id, decision },
      {
        onSuccess: () => toast.success(message),
        onError: (err) => toast.error(err.message),
        onSettled: () => setDeclining(null),
      },
    );
  }

  return (
    <div className="shell py-12 md:py-16">
      <title>Booking requests | SportNest</title>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="heading">Booking requests</h1>
          <p className="mt-3 text-lg text-muted">
            See who booked your facilities. If you don't answer, the booking still goes ahead.
          </p>
        </div>
        <Link to="/manage-facilities" className="btn btn-outline">
          Manage my facilities
        </Link>
      </div>

      {isPending ? (
        <Spinner label="Loading booking requests" />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : data.length === 0 ? (
        <Message
          title="No bookings yet"
          action={
            <Link to="/manage-facilities" className="btn btn-primary">
              Go to my facilities
            </Link>
          }
        >
          When someone books one of your facilities, it shows up here.
        </Message>
      ) : (
        <Requests
          bookings={data}
          busy={answer.isPending}
          onAccept={(booking) =>
            send(booking, "confirm", `${booking.user_name}'s booking is confirmed.`)
          }
          onDecline={setDeclining}
        />
      )}

      {declining && (
        <ConfirmDialog
          title="Decline this booking?"
          confirmLabel={answer.isPending ? "Declining…" : "Decline booking"}
          cancelLabel="Go back"
          busy={answer.isPending}
          onConfirm={() =>
            send(declining, "decline", `${declining.user_name}'s booking is declined.`)
          }
          onClose={() => setDeclining(null)}
        >
          {declining.user_name}, {declining.facility_name}, {formatDate(declining.booking_date)},{" "}
          {formatTimeSlot(declining.time_slot)}. The time opens up for other players. This can't be
          undone.
        </ConfirmDialog>
      )}
    </div>
  );
}

function Requests({ bookings, busy, onAccept, onDecline }) {
  // The API sends the latest date first. Games still to come read better soonest first.
  const upcoming = bookings.filter(isUpcoming).reverse();
  const waiting = upcoming.filter(({ status }) => status === "pending");
  const confirmed = upcoming.filter(({ status }) => status === "confirmed");
  const earlier = bookings.filter((booking) => !isUpcoming(booking));

  const month = venueNow().date.slice(0, 7);
  const income = bookings
    .filter(({ status }) => status === "pending" || status === "confirmed")
    .filter(({ booking_date }) => booking_date.startsWith(month))
    .reduce((sum, { total_price }) => sum + total_price, 0);
  const figures = [
    ["Waiting for you", waiting.length],
    ["Confirmed, to come", confirmed.length],
    ["Booked this month", formatPrice(income)],
  ];

  return (
    <div className="grid gap-12">
      <dl className="grid grid-cols-3 divide-x divide-line rounded border border-line bg-panel">
        {figures.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end px-3 py-4 sm:px-5">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="subheading">{value}</dd>
          </div>
        ))}
      </dl>
      <BookingList title="Waiting for your answer" bookings={waiting}>
        {(booking) => (
          <BookingRow key={booking._id} booking={booking} info={<Player booking={booking} />}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              aria-label={`Accept ${booking.user_name}'s booking at ${booking.facility_name}`}
              onClick={() => onAccept(booking)}
            >
              Accept
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={busy}
              aria-label={`Decline ${booking.user_name}'s booking at ${booking.facility_name}`}
              onClick={() => onDecline(booking)}
            >
              Decline
            </button>
          </BookingRow>
        )}
      </BookingList>
      <BookingList title="Confirmed" bookings={confirmed}>
        {(booking) => (
          <BookingRow key={booking._id} booking={booking} info={<Player booking={booking} />} />
        )}
      </BookingList>
      <BookingList title="Past, declined and cancelled" bookings={earlier}>
        {(booking) => (
          <BookingRow key={booking._id} booking={booking} info={<Player booking={booking} />} />
        )}
      </BookingList>
    </div>
  );
}

function Player({ booking }) {
  return (
    <>
      Booked by {booking.user_name},{" "}
      <a href={`mailto:${booking.user_email}`} className="underline hover:text-ink">
        {booking.user_email}
      </a>
    </>
  );
}
