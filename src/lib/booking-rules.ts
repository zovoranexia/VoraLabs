import { BOOKING } from "@/config/site";
import { businessSlotsForDay, toDiliDateKey } from "@/lib/time";

const DAY_MS = 24 * 60 * 60 * 1000;

/** First and last bookable Dili calendar days (inclusive) as YYYY-MM-DD. */
export function bookableRange(now: Date = new Date()): { first: string; last: string } {
  return { first: toDiliDateKey(now), last: toDiliDateKey(new Date(now.getTime() + BOOKING.horizonDays * DAY_MS)) };
}

/** A slot can be booked if it is in the business grid, after the minimum notice and inside the horizon. */
export function isSlotInGrid(start: Date, now: Date = new Date()): boolean {
  const dateKey = toDiliDateKey(start);
  const { first, last } = bookableRange(now);
  if (dateKey < first || dateKey > last) return false;
  if (start.getTime() < now.getTime() + BOOKING.minNoticeHours * 60 * 60 * 1000) return false;
  return businessSlotsForDay(dateKey).some((s) => s.getTime() === start.getTime());
}
