// "Today" means today at the venues, wherever the visitor is.
const venueClock = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Dhaka",
  dateStyle: "short",
  timeStyle: "short",
  hourCycle: "h23",
});

export function venueNow() {
  const [date, time] = venueClock.format(new Date()).split(", ");
  return { date, time };
}

export function hasStarted(date, start) {
  const now = venueNow();
  return date < now.date || (date === now.date && start <= now.time);
}
