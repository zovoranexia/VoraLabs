import type { ZodError } from "zod";
import { LOCALES } from "@/i18n/languages";
import type { DemoLogin, LocalizedText, ProjectResult } from "@/lib/content-types";

/** Shape returned by every admin server action (consumed by <AdminForm>). */
export interface ActionState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** One-time two-factor recovery codes, returned once by the action that created them. */
  recoveryCodes?: string[];
}

export const initialState: ActionState = {};

export const str = (fd: FormData, key: string): string => {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
};

/** Multi-line text keeps its inner newlines; only the ends are trimmed. */
export const text = str;

export const bool = (fd: FormData, key: string): boolean => fd.get(key) === "on" || fd.get(key) === "true";

export const int = (fd: FormData, key: string, fallback: number): number => {
  const raw = str(fd, key);
  if (raw === "") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.round(n) : fallback;
};

export const csv = (fd: FormData, key: string): string[] =>
  [...new Set(str(fd, key).split(/[\n,]+/).map((s) => s.trim()).filter(Boolean))];

/** name.en / name.tet / … → LocalizedText (empty translations dropped; `en` always present, possibly ""). */
export function readLocalized(fd: FormData, name: string): LocalizedText {
  const out: LocalizedText = { en: str(fd, `${name}.en`) };
  for (const l of LOCALES) {
    if (l === "en") continue;
    const v = str(fd, `${name}.${l}`);
    if (v) out[l] = v;
  }
  return out;
}

/** One item per line in each language's textarea; item N of every language is the same logical item. */
export function readLocalizedList(fd: FormData, name: string): LocalizedText[] {
  const perLocale = Object.fromEntries(
    LOCALES.map((l) => [l, str(fd, `${name}.${l}`).split("\n").map((s) => s.trim())]),
  ) as Record<(typeof LOCALES)[number], string[]>;
  const items: LocalizedText[] = [];
  for (let i = 0; i < perLocale.en.length; i++) {
    const en = perLocale.en[i] ?? "";
    if (!en) continue;
    const item: LocalizedText = { en };
    for (const l of LOCALES) {
      if (l === "en") continue;
      const v = perLocale[l][i];
      if (v) item[l] = v;
    }
    items.push(item);
  }
  return items;
}

/** results[0].value, results[0].label.en, results[0].label.tet … */
export function readResults(fd: FormData): ProjectResult[] {
  const indexes = new Set<number>();
  for (const key of fd.keys()) {
    const m = /^results\[(\d+)\]\./.exec(key);
    if (m) indexes.add(Number(m[1]));
  }
  const out: ProjectResult[] = [];
  for (const i of [...indexes].sort((a, b) => a - b)) {
    const value = str(fd, `results[${i}].value`);
    const label = readLocalized(fd, `results[${i}].label`);
    if (value && label.en) out.push({ value, label });
  }
  return out;
}

/** demoLogins[0].label, demoLogins[0].username, demoLogins[0].password … (rows without both username and password are dropped). */
export function readDemoLogins(fd: FormData): DemoLogin[] {
  const indexes = new Set<number>();
  for (const key of fd.keys()) {
    const m = /^demoLogins\[(\d+)\]\./.exec(key);
    if (m) indexes.add(Number(m[1]));
  }
  const out: DemoLogin[] = [];
  for (const i of [...indexes].sort((a, b) => a - b)) {
    const username = str(fd, `demoLogins[${i}].username`);
    const password = str(fd, `demoLogins[${i}].password`);
    if (username && password) out.push({ label: str(fd, `demoLogins[${i}].label`), username, password });
  }
  return out;
}

export function zodErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}

export const fail = (errors: Record<string, string>, message = "Please fix the highlighted fields."): ActionState => ({ ok: false, message, errors });
export const done = (message = "Saved."): ActionState => ({ ok: true, message });

/** Unique-constraint (P2002) friendly message helper. */
export function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002";
}
