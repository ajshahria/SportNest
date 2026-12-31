import { formatHour } from "../lib/format.js";
import { OPENING_HOURS } from "../lib/slots.js";

/** Lets an owner choose the hours a facility can be booked. */
export function SlotPicker({ value, onChange, error }) {
  const allSelected = value.length === OPENING_HOURS.length;

  const toggle = (slot) =>
    onChange(value.includes(slot) ? value.filter((s) => s !== slot) : [...value, slot]);

  return (
    <fieldset aria-describedby={error ? "slots-error" : undefined}>
      <legend className="font-semibold">Available time slots</legend>
      <div className="mt-1 mb-2.5 flex flex-wrap items-center justify-between gap-x-4 text-sm">
        <p className="text-muted">Each slot is one hour from the time shown.</p>
        <button
          type="button"
          className="min-h-9 font-semibold text-flag-text underline"
          onClick={() => onChange(allSelected ? [] : OPENING_HOURS)}
        >
          {allSelected ? "Clear all" : "Select all"}
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-10">
        {OPENING_HOURS.map((slot) => {
          const active = value.includes(slot);
          return (
            <button
              key={slot}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(slot)}
              className={`min-h-11 rounded border text-[0.95rem] font-semibold transition-colors ${
                active
                  ? "border-flag bg-flag text-white"
                  : "border-field-line bg-panel hover:border-ink"
              }`}
            >
              {formatHour(slot)}
            </button>
          );
        })}
      </div>
      {error && (
        <p id="slots-error" className="mt-1.5 text-sm font-medium text-flag-text">
          {error.message}
        </p>
      )}
    </fieldset>
  );
}
