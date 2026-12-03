import { APP_TIMEZONE, APP_TIMEZONE_LABEL, APP_UTC_OFFSET_MINUTES, BOOKING } from "@/config/site";
import { LANGUAGES, isLocale } from "@/i18n/languages";

/**
 * Time helpers anchored to Asia/Dili (UTC+9, no DST).
 *
 * Rule of thumb: the database stores UTC instants; anything a human reads or types is Dili time.
 * Because Timor-Leste has no DST, Dili wall-clock ↔ UTC is a constant 9-hour shift, which keeps
 * slot generation deterministic and testable without a timezone database.
 */

const OFFSET_MS = APP_UTC_OFFSET_MINUTES * 60_000;

export interface DiliParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number;
  minute: number;
  /** ISO weekday: Monday = 1 … Sunday = 7 */
  isoWeekday: number;
}

/** Break a UTC instant into Dili wall-clock parts. */
export function toDiliParts(date: Date): DiliParts {
  const shifted = new Date(date.getTime() + OFFSET_MS);
  const dow = shifted.getUTCDay();
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    isoWeekday: dow === 0 ? 7 : dow,
  };
}

/** "2026-12-03" for a UTC instant, as seen in Dili. */
export function toDiliDateKey(date: Date): string {
  const p = toDiliParts(date);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** Convert a Dili wall-clock date + time to the corresponding UTC instant. */
export function diliToUtc(dateKey: string, hour = 0, minute = 0): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) throw new RangeError(`Invalid date key "${dateKey}", expected YYYY-MM-DD`);
  const [, y, m, d] = match;
  const utc = Date.UTC(Number(y), Number(m) - 1, Number(d), hour, minute);
  const result = new Date(utc - OFFSET_MS);
  // Reject overflow like 2026-02-31 (Date.UTC silently rolls over to March).
  if (toDiliDateKey(result) !== dateKey) throw new RangeError(`Date "${dateKey}" does not exist`);
  return result;
}

/** Whether a Dili calendar day is a bookable business day. */
export function isBusinessDay(dateKey: string): boolean {
  const { isoWeekday } = toDiliParts(diliToUtc(dateKey, 12));
  return (BOOKING.workDays as readonly number[]).includes(isoWeekday);
}

/**
 * All slot start instants (UTC) for a Dili calendar day, Mon–Fri 09:00–17:00 TLT by default.
 * Does not filter booked or past slots — callers do that against the database / clock.
 */
export function businessSlotsForDay(dateKey: string): Date[] {
  if (!isBusinessDay(dateKey)) return [];
  const slots: Date[] = [];
  const lastStartMinute = BOOKING.endHour * 60 - BOOKING.slotMinutes;
  for (let minute = BOOKING.startHour * 60; minute <= lastStartMinute; minute += BOOKING.slotStepMinutes) {
    slots.push(diliToUtc(dateKey, Math.floor(minute / 60), minute % 60));
  }
  return slots;
}

/** Unique, stable identity of a slot used for the DB-level double-booking guard. */
export function slotKeyFor(start: Date): string {
  return start.toISOString();
}

function intlLocaleFor(locale: string): string {
  return isLocale(locale) ? LANGUAGES[locale].intlLocale : "en-US";
}

/** "Thu, 3 Dec 2026, 14:30 TLT" — canonical display for CMS, leads and bookings. */
export function formatDili(date: Date | string, locale = "en", withZoneLabel = true): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const text = new Intl.DateTimeFormat(intlLocaleFor(locale), {
    timeZone: APP_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(d);
  return withZoneLabel ? `${text} ${APP_TIMEZONE_LABEL}` : text;
}

/** "3 Dec 2026" — calendar date as seen in Dili. */
export function formatDiliDate(date: Date | string, locale = "en"): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(intlLocaleFor(locale), { timeZone: APP_TIMEZONE, day: "numeric", month: "short", year: "numeric" }).format(d);
}

/** "2026-12-03 14:30" (Dili wall-clock, 24h) — stable, sortable format for CSV exports. */
export function diliDateTimeForCsv(date: Date): string {
  const p = toDiliParts(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)} ${pad(p.hour)}:${pad(p.minute)}`;
}

/** "14:30 TLT" */
export function formatDiliTime(date: Date | string, locale = "en", withZoneLabel = true): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const text = new Intl.DateTimeFormat(intlLocaleFor(locale), {
    timeZone: APP_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(d);
  return withZoneLabel ? `${text} ${APP_TIMEZONE_LABEL}` : text;
}

/** Secondary helper: the same instant in the visitor's own timezone, e.g. "13:30 (Asia/Jakarta)". */
export function formatInTimeZone(date: Date | string, timeZone: string, locale = "en"): string {
  const d = typeof date === "string" ? new Date(date) : date;
  try {
    const text = new Intl.DateTimeFormat(intlLocaleFor(locale), {
      timeZone,
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(d);
    return `${text} (${timeZone})`;
  } catch {
    return formatDili(d, locale);
  }
}

/** True when the visitor's timezone has a different UTC offset from Dili at the given instant. */
export function differsFromDili(timeZone: string | undefined, at: Date = new Date()): boolean {
  if (!timeZone || timeZone === APP_TIMEZONE) return false;
  try {
    const fmt = (tz: string) =>
      new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at);
    return fmt(timeZone) !== fmt(APP_TIMEZONE);
  } catch {
    return false;
  }
}
