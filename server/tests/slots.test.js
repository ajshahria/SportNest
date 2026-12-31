import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { hasEnded } from "../src/lib/slots.js";

beforeEach(() => vi.useFakeTimers({ toFake: ["Date"] }));
afterEach(() => vi.useRealTimers());

// Dhaka is six hours ahead of UTC.
it.each([
  ["2026-03-10T13:59:00Z", ["18:00", "19:00"], false, "during the last hour"],
  ["2026-03-10T14:00:00Z", ["18:00", "19:00"], true, "as the last hour ends"],
  ["2026-03-10T13:30:00Z", ["18:00"], true, "after a one-hour booking"],
  ["2026-03-10T17:59:00Z", ["23:00"], false, "just before midnight"],
  ["2026-03-10T18:00:00Z", ["23:00"], true, "at midnight"],
])("at %s, a booking of %j has ended: %s (%s)", (now, slots, ended) => {
  vi.setSystemTime(new Date(now));
  expect(hasEnded("2026-03-10", slots)).toBe(ended);
});
