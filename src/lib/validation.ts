import { z } from "zod";
import { UPLOAD } from "@/config/site";
import { LOCALES } from "@/i18n/languages";
import { ADDON_KEYS, PAGES_MAX, PAGES_MIN, PRIORITIES, WEBSITE_TYPES } from "@/lib/pricing";
import { toDiliDateKey } from "@/lib/time";

/**
 * Shared Zod schemas (browser forms + API routes).
 * Error messages are *codes* ("required", "minLength:2", "budget:100:1000000") — the UI translates them
 * with the `validation.*` dictionary via translateIssue(), so errors appear in the visitor's language.
 */

export const BUDGET_MIN = 100;
export const BUDGET_MAX = 1_000_000;

const trimmed = (min: number, max: number) => z.string().trim().min(min, min <= 1 ? "required" : `minLength:${min}`).max(max, `maxLength:${max}`);
const optionalText = (max: number) => z.string().trim().max(max, `maxLength:${max}`).optional().default("");

export const emailField = z.string().trim().min(1, "required").max(200, "maxLength:200").email("email");
export const phoneField = z.string().trim().min(1, "required").regex(/^\+?[0-9\s\-().]{6,22}$/, "phone");

const localeField = z.enum(LOCALES).default("en");
const honeypot = z.string().max(0).optional().default(""); // real users leave it empty

export const urlLines = (raw: string): string[] => raw.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
const isHttpUrl = (s: string) => {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

export const estimateInputSchema = z.object({
  type: z.enum(WEBSITE_TYPES),
  pages: z.coerce.number().int().min(PAGES_MIN).max(PAGES_MAX),
  addons: z.array(z.enum(ADDON_KEYS)).max(ADDON_KEYS.length),
  priority: z.enum(PRIORITIES),
});

/** Fields of the quote form as the browser holds them (all strings). */
export const quoteFormSchema = z.object({
  fullName: trimmed(2, 100),
  email: emailField,
  phone: phoneField,
  company: optionalText(120),
  serviceType: z.enum(WEBSITE_TYPES, { errorMap: () => ({ message: "required" }) }),
  budgetUsd: z
    .string()
    .trim()
    .default("")
    .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) >= BUDGET_MIN && Number(v) <= BUDGET_MAX), `budget:${BUDGET_MIN}:${BUDGET_MAX}`),
  targetLaunch: z
    .string()
    .trim()
    .default("")
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "date")
    .refine((v) => v === "" || !/^\d{4}-\d{2}-\d{2}$/.test(v) || v >= toDiliDateKey(new Date()), "dateFuture"),
  referenceUrls: z
    .string()
    .max(2000, "maxLength:2000")
    .default("")
    .refine((v) => {
      const urls = urlLines(v);
      return urls.length <= 10 && urls.every(isHttpUrl);
    }, "url"),
  brief: trimmed(20, 4000),
  // Hidden context
  projectSlug: z.string().regex(/^[a-z0-9-]{0,120}$/).optional().default(""),
  locale: localeField,
  pageUrl: z.string().max(500).optional().default(""),
  visitorTimezone: z.string().max(60).optional().default(""),
  website: honeypot,
});
export type QuoteFormValues = z.input<typeof quoteFormSchema>;

export const bookingSchema = z.object({
  name: trimmed(2, 100),
  email: emailField,
  phone: z.string().trim().max(22).regex(/^(\+?[0-9\s\-().]{6,22})?$/, "phone").optional().default(""),
  company: optionalText(120),
  platform: z.enum(["GOOGLE_MEET", "ZOOM", "WHATSAPP_CALL"]),
  topic: optionalText(1000),
  /** ISO instant of the slot start (must match a generated Dili business slot). */
  slot: z.string().min(1, "slot").datetime({ message: "slot" }),
  locale: localeField,
  visitorTimezone: z.string().max(60).optional().default(""),
  website: honeypot,
});
export type BookingValues = z.input<typeof bookingSchema>;

export const chatMessageSchema = z.object({
  token: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/).optional(),
  name: z.string().trim().max(100).optional().default(""),
  email: z.string().trim().max(200).optional().default("").refine((v) => v === "" || emailField.safeParse(v).success, "email"),
  message: trimmed(1, 2000),
  pageUrl: z.string().max(500).optional().default(""),
  locale: localeField,
  website: honeypot,
});

export const dateKeySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** Max upload (bytes) and the accepted extensions, for client-side pre-checks. */
export const ATTACHMENT_ACCEPT = Object.keys(UPLOAD.allowed).map((e) => `.${e}`).join(",");

/** Translate a validation code into a localised message. `t` is useTranslations("validation"). */
export function translateIssue(t: (key: never, values?: Record<string, string | number>) => string, code: string | undefined): string {
  const [name = "required", a, b] = (code ?? "required").split(":");
  const call = t as unknown as (key: string, values?: Record<string, string | number>) => string;
  switch (name) {
    case "minLength":
      return call("minLength", { min: Number(a) });
    case "maxLength":
      return call("maxLength", { max: Number(a) });
    case "budget":
      return call("budget", { min: Number(a), max: Number(b) });
    case "fileSize":
      return call("fileSize", { max: Number(a) });
    case "required":
    case "email":
    case "phone":
    case "url":
    case "date":
    case "dateFuture":
    case "fileType":
    case "slot":
      return call(name);
    default:
      return call("required");
  }
}
