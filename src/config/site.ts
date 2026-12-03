/** Global, non-secret configuration. Anything brand-related lives here so it can be changed in one place. */

export const SITE_NAME = "Vora Labs";
/** Operating company and registered address shown in the footer (the address can be overridden in the CMS: SEO & analytics → Contact). */
export const COMPANY = {
  legalName: "Vorakai, Lda.",
  address: "The Hangar, Branditall Complex, Block F, Surik Mas, Fatu Meta, Bairo Pite, Dom Aleixo, Dili, Timor-Leste.",
} as const;

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Currency: every price, estimate and quote on the platform is USD. */
export const CURRENCY = "USD" as const;

/** All consultation scheduling, lead logs and CMS timestamps default to Dili time (UTC+9, no DST). */
export const APP_TIMEZONE = "Asia/Dili" as const;
export const APP_TIMEZONE_LABEL = "TLT" as const;
/** Fixed offset in minutes. Timor-Leste does not observe DST, so a constant is exact. */
export const APP_UTC_OFFSET_MINUTES = 9 * 60;

export const BOOKING = {
  /** Monday–Friday (ISO weekday numbers: Mon=1 … Sun=7). */
  workDays: [1, 2, 3, 4, 5],
  /** Business hours in TLT. A slot must END by `endHour`. */
  startHour: 9,
  endHour: 17,
  slotMinutes: 45,
  slotStepMinutes: 60,
  /** How far ahead visitors can book. */
  horizonDays: 30,
  /** Minimum notice before a slot can be booked. */
  minNoticeHours: 12,
} as const;

export const CONTACT = {
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
} as const;

export const UPLOAD = {
  maxBytes: Number(process.env.UPLOAD_MAX_BYTES ?? 10 * 1024 * 1024),
  /** Strict allow-list: extension → accepted MIME types. Verified against file signatures server-side. */
  allowed: {
    pdf: ["application/pdf"],
    docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    png: ["image/png"],
    jpg: ["image/jpeg"],
    jpeg: ["image/jpeg"],
  },
} as const;
