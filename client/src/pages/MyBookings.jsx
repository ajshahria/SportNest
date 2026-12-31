import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { FacilityImage } from "../components/FacilityImage.jsx";
import { LoadError, Message } from "../components/Message.jsx";
import { Spinner } from "../components/Spinner.jsx";
import { formatDate, formatPrice, formatTimeSlot } from "../lib/format.js";
import { useCancelBooking, useMyBookings } from "../lib/queries.js";
import { hasStarted } from "../lib/venue-time.js";

const isUpcoming = ({ status, booking_date, slots }) =>
  status === "pending" && !hasStarted(booking_date, slots[0]);

export default function MyBookings() {
  const { data, isPending, error, refetch } = useMyBookings();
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
      <p className="mt-3 mb-10 text-lg text-muted">You can cancel any time before the start.</p>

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
          {upcoming.length > 0 && (
            <BookingList title="Upcoming" bookings={upcoming} onCancel={setCancelling} />
          )}
          {earlier.length > 0 && <BookingList title="Past and cancelled" bookings={earlier} />}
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

function BookingList({ title, bookings, onCancel }) {
  return (
    <section>
      <h2 className="subheading mb-4">
        {title} ({bookings.length})
      </h2>
      <ul className="grid gap-4">
        {bookings.map((booking) => (
          <BookingRow key={booking._id} booking={booking} onCancel={onCancel} />
        ))}
      </ul>
    </section>
  );
}

function BookingRow({ booking, onCancel }) {
  const details = [
    ["Date", formatDate(booking.booking_date)],
    ["Time slot", formatTimeSlot(booking.time_slot)],
    ["Price", formatPrice(booking.total_price)],
  ];
  return (
    <li className="grid items-center gap-x-6 gap-y-4 rounded border border-line bg-panel p-4 sm:grid-cols-[10rem_1fr] lg:grid-cols-[10rem_1fr_auto]">
      <FacilityImage
        src={booking.facility_image}
        type={booking.facility_type}
        className={`aspect-3/2 w-full rounded ${onCancel ? "" : "opacity-60 grayscale"}`}
      />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="subheading truncate">
            <Link to={`/facility/${booking.facility_id}`} className="hover:underline">
              {booking.facility_name}
            </Link>
          </h3>
          <StatusTag status={booking.status} />
        </div>
        <p className="text-muted">{booking.facility_location}</p>
        <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {onCancel && (
        <button
          type="button"
          className="btn btn-outline sm:col-start-2 sm:justify-self-start lg:col-start-3"
          aria-label={`Cancel booking at ${booking.facility_name}`}
          onClick={() => onCancel(booking)}
        >
          Cancel Booking
        </button>
      )}
    </li>
  );
}

function StatusTag({ status }) {
  const pending = status === "pending";
  return (
    <span
      className={`rounded-sm border px-2 py-0.5 text-sm font-semibold ${
        pending ? "border-ink" : "border-line text-muted"
      }`}
    >
      {pending ? "Pending" : "Cancelled"}
    </span>
  );
}
