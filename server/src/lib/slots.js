// A slot is one hour, named by its start time: "18:00" means 18:00 to 19:00.

const VENUE_TIME_ZONE = "Asia/Dhaka";

const venueClock = new Intl.DateTimeFormat("en-CA", {
  timeZone: VENUE_TIME_ZONE,
  dateStyle: "short",
  timeStyle: "short",
  hourCycle: "h23",
});

/** The current date and time at the venues: { date: "2026-01-31", time: "18:05" }. */
export function venueNow() {
  const [date, time] = venueClock.format(new Date()).split(", ");
  return { date, time };
}

const toTime = (hour) => `${String(hour).padStart(2, "0")}:00`;
const toHour = (time) => Number(time.slice(0, 2));

/** ("18:00", 2) -> ["18:00", "19:00"] */
export function slotsFrom(start, hours) {
  return Array.from({ length: hours }, (_, i) => toTime(toHour(start) + i));
}

/** ("18:00", 2) -> "18:00-20:00" */
export function timeRange(start, hours) {
  return `${start}-${toTime(toHour(start) + hours)}`;
}

export function hasStarted(date, start) {
  const now = venueNow();
  return date < now.date || (date === now.date && start <= now.time);
}

/** A booking has ended once its last hour is over. */
export const hasEnded = (date, slots) => hasStarted(date, toTime(toHour(slots.at(-1)) + 1));
