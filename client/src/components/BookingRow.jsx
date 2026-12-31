import { Link } from "react-router";
import { formatDate, formatPrice, formatTimeSlot } from "../lib/format.js";
import { hasStarted } from "../lib/venue-time.js";
import { FacilityImage } from "./FacilityImage.jsx";

/** Still going ahead: not cancelled or declined, and not started. */
export const isUpcoming = ({ status, booking_date, slots }) =>
  (status === "pending" || status === "confirmed") && !hasStarted(booking_date, slots[0]);

export function BookingList({ title, bookings, children }) {
  if (bookings.length === 0) return null;
  return (
    <section>
      <h2 className="subheading mb-4">
        {title} ({bookings.length})
      </h2>
      <ul className="grid gap-4">{bookings.map(children)}</ul>
    </section>
  );
}

/** `info` goes under the facility's name, `note` under the details, `children` are the buttons. */
export function BookingRow({ booking, info, note, children }) {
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
        className={`aspect-3/2 w-full rounded ${isUpcoming(booking) ? "" : "opacity-60 grayscale"}`}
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
        <p className="wrap-anywhere text-muted">{info}</p>
        <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {note && <div className="mt-3">{note}</div>}
      </div>
      {children && (
        <div className="flex flex-wrap gap-3 sm:col-start-2 lg:col-start-3">{children}</div>
      )}
    </li>
  );
}

const statusTags = {
  pending: ["Pending", "border-ink"],
  confirmed: ["Confirmed", "border-ink bg-ink text-ground"],
  declined: ["Declined", "border-line text-muted"],
  cancelled: ["Cancelled", "border-line text-muted"],
};

function StatusTag({ status }) {
  const [label, style] = statusTags[status];
  return (
    <span className={`rounded-sm border px-2 py-0.5 text-sm font-semibold ${style}`}>{label}</span>
  );
}
