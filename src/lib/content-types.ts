import { LOCALES, type Locale } from "@/i18n/languages";

/** Localised string stored as JSON in the database. English is required and acts as the fallback. */
export type LocalizedText = { en: string } & Partial<Record<Exclude<Locale, "en">, string>>;

/** Result metric on a case study (e.g. { value: "+68%", label: { en: "Organic traffic" } }). */
export interface ProjectResult {
  value: string;
  label: LocalizedText;
}

/** Public demo account shown beside a live demo (never a real credential). */
export interface DemoLogin {
  label: string;
  username: string;
  password: string;
}

/** Defensive read of the `Project.demoLogins` JSON column: skips malformed rows. */
export function parseDemoLogins(value: unknown): DemoLogin[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (typeof item !== "object" || item === null) return [];
    const { label, username, password } = item as Record<string, unknown>;
    if (typeof username !== "string" || typeof password !== "string" || !username || !password) return [];
    return [{ label: typeof label === "string" ? label : "", username, password }];
  });
}

export function isLocalizedText(value: unknown): value is LocalizedText {
  return typeof value === "object" && value !== null && typeof (value as { en?: unknown }).en === "string";
}

/** Resolve a localised value for a locale, falling back to English, then to an empty string. */
export function pickText(value: unknown, locale: string): string {
  if (!isLocalizedText(value)) return "";
  const hit = (value as Record<string, string | undefined>)[locale];
  return hit && hit.trim() !== "" ? hit : value.en;
}

/** Resolve a JSON array of LocalizedText. Invalid entries are skipped. */
export function pickTextList(value: unknown, locale: string): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isLocalizedText).map((item) => pickText(item, locale));
}

/** Which locales have a non-empty translation — used by the CMS to show translation completeness. */
export function translatedLocales(value: unknown): Locale[] {
  if (!isLocalizedText(value)) return [];
  return LOCALES.filter((l) => {
    const v = (value as Record<string, string | undefined>)[l];
    return typeof v === "string" && v.trim() !== "";
  });
}
