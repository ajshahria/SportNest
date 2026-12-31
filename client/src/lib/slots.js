// A slot is one hour, named by its start time: "18:00" means 18:00 to 19:00.
const toHour = (time) => Number(time.slice(0, 2));
const toTime = (hour) => `${String(hour).padStart(2, "0")}:00`;

/** Hours an owner can open a facility for: 5 AM to midnight. */
export const OPENING_HOURS = Array.from({ length: 19 }, (_, i) => toTime(i + 5));

/** ("18:00", 2) -> "18:00-20:00" */
export const timeRange = (start, hours) => `${start}-${toTime(toHour(start) + hours)}`;

/** How many free hours follow each other without a gap, counting from `start`. */
export function freeHoursFrom(slots, start) {
  const free = new Set(slots.filter((slot) => slot.status === "free").map((slot) => slot.start));
  let hours = 0;
  while (free.has(toTime(toHour(start) + hours))) hours++;
  return hours;
}
