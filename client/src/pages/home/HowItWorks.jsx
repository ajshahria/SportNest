import { formatHour } from "../../lib/format.js";

const steps = [
  {
    title: "Pick a facility",
    text: "Search by name or filter by sport. Every listing shows its price, capacity and opening hours.",
  },
  {
    title: "Choose your hours",
    text: "Select a date to see which hours are free. Tap a start time, then add more hours if you need them.",
  },
  {
    title: "Turn up and play",
    text: "The hour is held for you while the owner confirms, and you pay at the venue. Plans changed? Cancel any time before the start.",
  },
];

// An example evening, to show how the slot picker reads.
const evening = [
  ["16:00", "booked"],
  ["17:00", "free"],
  ["18:00", "chosen"],
  ["19:00", "chosen"],
  ["20:00", "free"],
  ["21:00", "booked"],
  ["22:00", "free"],
];
const slotStyle = {
  free: "border-field-line bg-panel",
  chosen: "border-flag bg-flag text-white",
  booked: "border-line text-muted line-through",
};

export function HowItWorks() {
  return (
    <section className="mt-20 border-y border-line bg-panel py-16 md:mt-28 md:py-24">
      <div className="shell">
        <h2 className="heading">How booking works</h2>
        <ol className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
          {steps.map(({ title, text }, i) => (
            <li key={title} className="border-t-2 border-ink pt-5">
              <h3 className="subheading">
                {i + 1}. {title}
              </h3>
              <p className="mt-2 text-muted">{text}</p>
            </li>
          ))}
        </ol>
        <figure className="mt-12">
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {evening.map(([start, state]) => (
              <li
                key={start}
                className={`rounded border py-3 text-center font-semibold ${slotStyle[state]}`}
              >
                {formatHour(start)}
                <span className="sr-only">, {state}</span>
              </li>
            ))}
          </ul>
          <figcaption className="mt-3 text-sm text-muted">
            An example evening: 6 to 8 PM is selected, and crossed-out hours are already booked.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
