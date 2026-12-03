"use server";

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { json, localizedSchema, optionalLocalizedSchema, refreshPublicContent } from "@/lib/admin/content";
import { bool, done, fail, readLocalized, str, zodErrors, type ActionState } from "@/lib/admin/forms";
import { requireAdmin } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";
import { PAGE_SEO_KEYS } from "@/lib/seo-keys";

const imageUrl = z.string().trim().max(500).regex(/^(\/|https?:\/\/)/, "Use an uploaded image or full https:// URL").or(z.literal(""));

const settingsSchema = z.object({
  siteName: z.string().trim().min(1).max(60),
  titleTemplate: z.string().trim().min(1).max(80).refine((v) => v.includes("%s"), "Must contain %s (the page title)"),
  defaultTitle: localizedSchema("Default title", 120),
  defaultDescription: localizedSchema("Default description", 320),
  defaultOgImage: imageUrl,
  searchConsoleVerification: z.string().trim().regex(/^[A-Za-z0-9_-]{10,100}$/, "Paste only the token (content value), not the whole tag").or(z.literal("")),
  bingVerification: z.string().trim().regex(/^[A-Za-z0-9_-]{10,100}$/, "Paste only the token").or(z.literal("")),
  ga4MeasurementId: z.string().trim().regex(/^G-[A-Z0-9]{6,14}$/, "Format: G-XXXXXXXXXX").or(z.literal("")),
  gtmContainerId: z.string().trim().regex(/^GTM-[A-Z0-9]{4,10}$/, "Format: GTM-XXXXXXX").or(z.literal("")),
  whatsappNumber: z.string().trim().regex(/^\d{7,15}$/, "Digits only, international format (e.g. 67077000000)").or(z.literal("")),
  contactEmail: z.string().trim().email("Enter a valid email").max(200).or(z.literal("")),
  contactPhone: z.string().trim().max(40),
  address: z.string().trim().max(300),
});

const metricSchema = z.object({
  key: z.string().regex(/^[a-z0-9_-]{1,30}$/),
  value: z.number().min(0).max(1_000_000_000),
  suffix: z.string().max(5),
  label: localizedSchema("Metric label", 60),
});

export async function saveSiteSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();

  const metricsRaw: unknown[] = [];
  for (let i = 0; i < 12; i++) {
    const key = str(fd, `m${i}.key`);
    if (!key) continue;
    metricsRaw.push({ key, value: Number(str(fd, `m${i}.value`) || 0), suffix: str(fd, `m${i}.suffix`), label: readLocalized(fd, `m${i}.label`) });
  }

  const parsed = settingsSchema.safeParse({
    siteName: str(fd, "siteName"),
    titleTemplate: str(fd, "titleTemplate"),
    defaultTitle: readLocalized(fd, "defaultTitle"),
    defaultDescription: readLocalized(fd, "defaultDescription"),
    defaultOgImage: str(fd, "defaultOgImage"),
    searchConsoleVerification: str(fd, "searchConsoleVerification"),
    bingVerification: str(fd, "bingVerification"),
    ga4MeasurementId: str(fd, "ga4MeasurementId").toUpperCase(),
    gtmContainerId: str(fd, "gtmContainerId").toUpperCase(),
    whatsappNumber: str(fd, "whatsappNumber").replace(/[^\d]/g, ""),
    contactEmail: str(fd, "contactEmail"),
    contactPhone: str(fd, "contactPhone"),
    address: str(fd, "address"),
  });
  const metrics = z.array(metricSchema).max(8).safeParse(metricsRaw);
  if (!parsed.success || !metrics.success) {
    return fail({ ...(parsed.success ? {} : zodErrors(parsed.error)), ...(metrics.success ? {} : Object.fromEntries(Object.entries(zodErrors(metrics.error)).map(([k, v]) => [`metrics.${k}`, v]))) });
  }
  const v = parsed.data;
  const data = {
    siteName: v.siteName,
    titleTemplate: v.titleTemplate,
    defaultTitle: json(v.defaultTitle),
    defaultDescription: json(v.defaultDescription),
    defaultOgImage: v.defaultOgImage || null,
    searchConsoleVerification: v.searchConsoleVerification || null,
    bingVerification: v.bingVerification || null,
    ga4MeasurementId: v.ga4MeasurementId || null,
    gtmContainerId: v.gtmContainerId || null,
    whatsappNumber: v.whatsappNumber || null,
    contactEmail: v.contactEmail || null,
    contactPhone: v.contactPhone || null,
    address: v.address || null,
    metrics: json(metrics.data),
  };
  await prisma.siteSettings.upsert({ where: { id: "global" }, update: data, create: { id: "global", ...data } });
  refreshPublicContent();
  return done("Site settings saved. Changes appear on the public site within a few seconds.");
}

const pageSchema = z.object({
  title: optionalLocalizedSchema(120),
  description: optionalLocalizedSchema(320),
  ogImage: imageUrl,
  noIndex: z.boolean(),
});

export async function savePageSeo(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const errors: Record<string, string> = {};
  const rows: { key: string; data: z.infer<typeof pageSchema> }[] = [];

  for (const key of PAGE_SEO_KEYS) {
    const parsed = pageSchema.safeParse({
      title: readLocalized(fd, `${key}.title`),
      description: readLocalized(fd, `${key}.description`),
      ogImage: str(fd, `${key}.ogImage`),
      noIndex: bool(fd, `${key}.noIndex`),
    });
    if (!parsed.success) {
      for (const [k, msg] of Object.entries(zodErrors(parsed.error))) errors[`${key}.${k}`] = msg;
      continue;
    }
    rows.push({ key, data: parsed.data });
  }
  if (Object.keys(errors).length > 0) return fail(errors);

  await prisma.$transaction(
    rows.map(({ key, data }) => {
      const values = { title: data.title ? json(data.title) : Prisma.JsonNull, description: data.description ? json(data.description) : Prisma.JsonNull, ogImage: data.ogImage || null, noIndex: data.noIndex };
      return prisma.pageSeo.upsert({ where: { pageKey: key }, update: values, create: { pageKey: key, ...values } });
    }),
  );
  refreshPublicContent();
  return done("Page SEO saved.");
}
