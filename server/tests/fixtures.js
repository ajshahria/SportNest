import { venueNow } from "../src/lib/slots.js";

export const facilityInput = (overrides = {}) => ({
  name: "Test Turf",
  facility_type: "Football",
  image: "https://example.com/turf.jpg",
  location: "Dhanmondi, Dhaka",
  price_per_hour: 1500,
  capacity: 10,
  available_slots: ["17:00", "18:00", "19:00", "21:00"],
  description: "A five-a-side turf with floodlights and changing rooms.",
  ...overrides,
});

/** A date `days` away from today in the venue's time zone, as YYYY-MM-DD. */
export function dayFromNow(days) {
  const date = new Date(`${venueNow().date}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
