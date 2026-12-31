export const formatPrice = (amount) => `Tk ${amount.toLocaleString("en-US")}`;

const clock = (time) => {
  const hour = Number(time.slice(0, 2)) % 24;
  return { hour: hour % 12 || 12, period: hour < 12 ? "AM" : "PM" };
};

/** "18:00" -> "6 PM" */
export function formatHour(time) {
  const { hour, period } = clock(time);
  return `${hour} ${period}`;
}

/** "18:00-20:00" -> "6 – 8 PM", "11:00-13:00" -> "11 AM – 1 PM" */
export function formatTimeSlot(range) {
  const [start, end] = range.split("-");
  const samePeriod = clock(start).period === clock(end).period;
  return `${samePeriod ? clock(start).hour : formatHour(start)} – ${formatHour(end)}`;
}

/** "2026-01-31" -> "Sat, 31 Jan 2026" */
export const formatDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
