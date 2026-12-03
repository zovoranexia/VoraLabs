import "server-only";
import type { Prisma } from "@prisma/client";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { LOCALES } from "@/i18n/languages";
import { slugify } from "@/lib/markdown";

/** Prisma's Json input is stricter than our domain types; this is the single, deliberate cast point for the CMS. */
export const json = (value: unknown) => value as Prisma.InputJsonValue;

/** After any content write: drop the cached public read-model and refresh the public pages. */
export function refreshPublicContent(): void {
  revalidateTag("content");
  revalidatePath("/", "layout");
}

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const slugSchema = z.string().trim().min(2, "Slug must be at least 2 characters").max(100).regex(SLUG_RE, "Use lowercase letters, numbers and single hyphens only");

/** Slug from the form, or derived from the English title when left empty. */
export const slugFrom = (given: string, fallbackTitle: string): string => (given.trim() || slugify(fallbackTitle)).toLowerCase();

export const localizedSchema = (label: string, max = 500) =>
  z
    .object({ en: z.string().trim().min(1, `${label}: English text is required`).max(max, `${label} is limited to ${max} characters`) })
    .catchall(z.string().trim().max(max, `${label} is limited to ${max} characters`));

export const optionalLocalizedSchema = (max = 500) =>
  z
    .object({ en: z.string().trim().max(max).default("") })
    .catchall(z.string().trim().max(max))
    .transform((v) => (Object.values(v).some((s) => s) ? v : null));

export const ID_RE = /^[A-Za-z0-9_-]{5,40}$/;
export const idSchema = z.string().regex(ID_RE);

export const wordCount = (s: string) => (s.match(/[\p{L}\p{N}]+/gu) ?? []).length;
/** Languages the CMS edits (used by SEO forms). */
export const CMS_LOCALES = LOCALES;

export const FAQ_GROUPS = ["pricing", "ownership", "payments", "revisions", "support"] as const;
export const BLOG_CATEGORIES = ["web-design", "seo", "tech-insights", "digital-transformation"] as const;
