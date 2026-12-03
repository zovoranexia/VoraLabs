import type { LocalizedText } from "../../src/lib/content-types";

/**
 * Positional localised-text builder: l(en, tet, pt, id, zh, ko).
 * Trailing locales can be omitted — missing translations fall back to English at render time.
 */
export function l(en: string, tet?: string, pt?: string, id?: string, zh?: string, ko?: string): LocalizedText {
  const out: LocalizedText = { en };
  if (tet) out.tet = tet;
  if (pt) out.pt = pt;
  if (id) out.id = id;
  if (zh) out.zh = zh;
  if (ko) out.ko = ko;
  return out;
}

/** Days from "now" at seed time, as a Date. Negative = in the past. */
export function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}
