import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { formatHour, formatPrice, formatTimeSlot, plural } from "../lib/format.js";
import { useAvailability, useCreateBooking } from "../lib/queries.js";
import { freeHoursFrom, timeRange } from "../lib/slots.js";
import { venueNow } from "../lib/venue-time.js";
import { useAuth } from "./AuthProvider.jsx";
import { DemoBookingNotice } from "./DemoBookingNotice.jsx";
import { Field } from "./Field.jsx";
import { LoadError } from "./Message.jsx";
import { Spinner } from "./Spinner.jsx";

const legend = [
  ["Free", "border-field-line bg-panel"],
  ["Selected", "border-flag bg-flag"],
  ["Unavailable", "border-line bg-line"],
];

export function BookingForm({ facility }) {
  const { isDemo } = useAuth();
  if (isDemo && !facility.demo_user) return <DemoBookingNotice />;
  return <SlotForm facility={facility} />;
}

function SlotForm({ facility }) {
  const navigate = useNavigate();
  const today = venueNow().date;
  const [date, setDate] = useState(today);
  const [start, setStart] = useState(null);
  const [hours, setHours] = useState(1);
  const { data: slots, isPending, error, refetch } = useAvailability(facility._id, date);
  const createBooking = useCreateBooking();

  // The free hours can change under us, so the selection is checked on every render.
  const maxHours = slots && start ? freeHoursFrom(slots, start) : 0;
  const isSelected = maxHours > 0;
  const bookedHours = Math.min(hours, maxHours);
  const total = facility.price_per_hour * bookedHours;
  const inSelection = (time) =>
    isSelected && time >= start && time < timeRange(start, bookedHours).split("-")[1];

  function changeDate(value) {
    setDate(value);
    setStart(null);
    setHours(1);
  }

  function selectStart(time) {
    setStart(time);
    setHours(1);
  }

  function handleSubmit(event) {
    event.preventDefault();
    createBooking.mutate(
      { facility_id: facility._id, booking_date: date, start, hours: bookedHours },
      {
        onSuccess: () => {
          toast.success(`Your request to ${facility.name} is sent. The time is held for you.`);
          navigate("/my-bookings");
        },
        onError: (err) => toast.error(err.message),
      },
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-5 rounded border border-line bg-panel p-5 sm:p-6 lg:sticky lg:top-24"
    >
      <h2 className="subheading">Book this facility</h2>
      <Field label="Facility name">
        {(props) => <input readOnly value={facility.name} {...props} />}
      </Field>
      <Field label="Booking date">
        {(props) => (
          <input
            type="date"
            required
            min={today}
            value={date}
            onChange={(event) => changeDate(event.target.value)}
            {...props}
          />
        )}
      </Field>

      <fieldset>
        <legend className="mb-1.5 font-semibold">Time slot</legend>
        {!date ? (
          <p className="text-muted">Choose a date to see the free hours.</p>
        ) : isPending ? (
          <Spinner label="Checking free hours" className="min-h-40" />
        ) : error ? (
          <LoadError error={error} onRetry={refetch} />
        ) : (
          <>
            <div className="grid grid-cols-4 gap-2">
              {slots.map(({ start: time, status }) => (
                <button
                  key={time}
                  type="button"
                  disabled={status !== "free"}
                  aria-pressed={inSelection(time)}
                  onClick={() => selectStart(time)}
                  className={`min-h-11 rounded border text-[0.95rem] font-semibold transition-colors disabled:cursor-not-allowed disabled:border-line disabled:bg-line/50 disabled:text-muted disabled:line-through ${
                    inSelection(time)
                      ? "border-flag bg-flag text-white"
                      : "border-field-line hover:border-ink"
                  }`}
                >
                  {formatHour(time)}
                </button>
              ))}
            </div>
            <ul
              className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted"
              aria-hidden="true"
            >
              {legend.map(([label, style]) => (
                <li key={label} className="flex items-center gap-1.5">
                  <span className={`size-3 rounded-[2px] border ${style}`} /> {label}
                </li>
              ))}
            </ul>
            {slots.every(({ status }) => status !== "free") && (
              <p className="mt-3 font-medium">No free hours left on this day. Try another date.</p>
            )}
          </>
        )}
      </fieldset>

      <Field
        label="Hours"
        hint={
          isSelected
            ? `Up to ${plural(maxHours, "hour")} in a row from ${formatHour(start)}.`
            : "Choose a start time first."
        }
      >
        {(props) => (
          <select
            disabled={!isSelected}
            value={isSelected ? bookedHours : ""}
            onChange={(event) => setHours(Number(event.target.value))}
            {...props}
            className="input disabled:opacity-60"
          >
            {!isSelected && <option value="">–</option>}
            {Array.from({ length: maxHours }, (_, i) => (
              <option key={i} value={i + 1}>
                {plural(i + 1, "hour")}, {formatTimeSlot(timeRange(start, i + 1))}
              </option>
            ))}
          </select>
        )}
      </Field>

      <div className="flex items-baseline justify-between border-t border-line pt-4">
        <span className="font-semibold">Total price</span>
        <output className="text-2xl font-extrabold tabular-nums">{formatPrice(total)}</output>
      </div>
      <button
        type="submit"
        disabled={!isSelected || createBooking.isPending}
        className="btn btn-primary"
      >
        {createBooking.isPending
          ? "Booking…"
          : isSelected
            ? `Book ${formatTimeSlot(timeRange(start, bookedHours))}`
            : "Select a time slot"}
      </button>
      <p className="-mt-2 text-center text-sm text-muted">
        You pay at the venue. Cancel free of charge before the start.
      </p>
    </form>
  );
}
