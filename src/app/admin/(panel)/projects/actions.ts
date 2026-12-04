"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { z } from "zod";
import { json, idSchema, localizedSchema, optionalLocalizedSchema, refreshPublicContent, slugFrom, slugSchema } from "@/lib/admin/content";
import { bool, csv, done, fail, int, isUniqueViolation, readDemoLogins, readLocalized, readLocalizedList, readResults, str, zodErrors, type ActionState } from "@/lib/admin/forms";
import { requireAdmin, requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";

const score = z.number().int().min(0).max(100);
const imageUrl = z.string().trim().max(500).regex(/^(\/|https?:\/\/)/, "Use an uploaded image or a full https:// URL");

const projectSchema = z.object({
  slug: slugSchema,
  status: z.enum(["DRAFT", "PUBLISHED"]),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  categoryId: idSchema,
  title: localizedSchema("Title", 120),
  summary: localizedSchema("Summary", 300),
  clientName: z.string().trim().min(1, "Client name is required").max(120),
  industry: z.string().trim().max(120),
  challenge: localizedSchema("Challenge", 4000),
  solution: localizedSchema("Solution", 4000),
  features: z.array(localizedSchema("Feature", 200)).max(30),
  results: z.array(z.object({ value: z.string().max(30), label: localizedSchema("KPI label", 100) })).max(8),
  previewImage: imageUrl,
  desktopImage: imageUrl,
  mobileImage: imageUrl.or(z.literal("")),
  screenshots: z.array(imageUrl).max(12),
  demoUrl: z.string().trim().min(1, "Demo URL is required").max(500).regex(/^(\/demo\/[a-z0-9-]+|https?:\/\/.+)$/i, "Use /demo/<slug> or a full https:// URL"),
  demoLogins: z.array(z.object({ label: z.string().max(40), username: z.string().min(1).max(120), password: z.string().min(1).max(120) })).max(6),
  priceUsd: z.number().int().min(0).max(1_000_000),
  deliveryDays: z.number().int().min(1).max(365),
  techStack: z.array(z.string().max(40)).max(20),
  tags: z.array(z.string().max(40)).max(20),
  compatibleBrowsers: z.array(z.string().max(40)).max(10),
  highResolution: z.boolean(),
  responsive: z.boolean(),
  includesSourceCode: z.boolean(),
  perfScore: score,
  accessibilityScore: score,
  seoScore: score,
  bestPracticesScore: score,
  lcpMs: z.number().int().min(0).max(60_000),
  clsScore: z.number().min(0).max(5),
  inpMs: z.number().int().min(0).max(10_000),
  seoTitle: optionalLocalizedSchema(120),
  seoDescription: optionalLocalizedSchema(300),
  ogImage: imageUrl.or(z.literal("")),
});

function parse(fd: FormData) {
  const titleLoc = readLocalized(fd, "title");
  const preview = str(fd, "previewImage");
  return projectSchema.safeParse({
    slug: slugFrom(str(fd, "slug"), titleLoc.en),
    status: str(fd, "status") || "DRAFT",
    featured: bool(fd, "featured"),
    sortOrder: int(fd, "sortOrder", 100),
    categoryId: str(fd, "categoryId"),
    title: titleLoc,
    summary: readLocalized(fd, "summary"),
    clientName: str(fd, "clientName"),
    industry: str(fd, "industry"),
    challenge: readLocalized(fd, "challenge"),
    solution: readLocalized(fd, "solution"),
    features: readLocalizedList(fd, "features"),
    results: readResults(fd),
    previewImage: preview,
    desktopImage: str(fd, "desktopImage") || preview,
    mobileImage: str(fd, "mobileImage"),
    screenshots: str(fd, "screenshots").split("\n").map((s) => s.trim()).filter(Boolean),
    demoUrl: str(fd, "demoUrl"),
    demoLogins: readDemoLogins(fd),
    priceUsd: int(fd, "priceUsd", 0),
    deliveryDays: int(fd, "deliveryDays", 14),
    techStack: csv(fd, "techStack"),
    tags: csv(fd, "tags"),
    compatibleBrowsers: csv(fd, "compatibleBrowsers"),
    highResolution: bool(fd, "highResolution"),
    responsive: bool(fd, "responsive"),
    includesSourceCode: bool(fd, "includesSourceCode"),
    perfScore: int(fd, "perfScore", 90),
    accessibilityScore: int(fd, "accessibilityScore", 100),
    seoScore: int(fd, "seoScore", 100),
    bestPracticesScore: int(fd, "bestPracticesScore", 100),
    lcpMs: int(fd, "lcpMs", 1500),
    clsScore: Number(str(fd, "clsScore") || 0.01),
    inpMs: int(fd, "inpMs", 120),
    seoTitle: readLocalized(fd, "seoTitle"),
    seoDescription: readLocalized(fd, "seoDescription"),
    ogImage: str(fd, "ogImage"),
  });
}

export async function saveProject(id: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const parsed = parse(formData);
  if (!parsed.success) return fail(zodErrors(parsed.error));
  const v = parsed.data;

  const data = {
    slug: v.slug,
    status: v.status,
    featured: v.featured,
    sortOrder: v.sortOrder,
    categoryId: v.categoryId,
    title: json(v.title),
    summary: json(v.summary),
    clientName: v.clientName,
    industry: v.industry || null,
    challenge: json(v.challenge),
    solution: json(v.solution),
    features: json(v.features),
    results: json(v.results),
    previewImage: v.previewImage,
    desktopImage: v.desktopImage,
    mobileImage: v.mobileImage || null,
    screenshots: v.screenshots,
    demoUrl: v.demoUrl,
    demoIsExternal: /^https?:\/\//i.test(v.demoUrl),
    demoLogins: v.demoLogins.length > 0 ? json(v.demoLogins) : Prisma.JsonNull,
    priceUsd: v.priceUsd,
    deliveryDays: v.deliveryDays,
    techStack: v.techStack,
    tags: v.tags,
    compatibleBrowsers: v.compatibleBrowsers,
    highResolution: v.highResolution,
    responsive: v.responsive,
    includesSourceCode: v.includesSourceCode,
    perfScore: v.perfScore,
    accessibilityScore: v.accessibilityScore,
    seoScore: v.seoScore,
    bestPracticesScore: v.bestPracticesScore,
    lcpMs: v.lcpMs,
    clsScore: new Prisma.Decimal(v.clsScore),
    inpMs: v.inpMs,
    seoTitle: v.seoTitle ? json(v.seoTitle) : Prisma.JsonNull,
    seoDescription: v.seoDescription ? json(v.seoDescription) : Prisma.JsonNull,
    ogImage: v.ogImage || null,
  };

  try {
    if (id) {
      const existing = await prisma.project.findUnique({ where: { id: idSchema.parse(id) }, select: { publishedAt: true } });
      if (!existing) return fail({}, "This project no longer exists.");
      await prisma.project.update({ where: { id }, data: { ...data, publishedAt: v.status === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : existing.publishedAt } });
      refreshPublicContent();
      return done("Project saved.");
    }
    const created = await prisma.project.create({ data: { ...data, publishedAt: v.status === "PUBLISHED" ? new Date() : null }, select: { id: true } });
    refreshPublicContent();
    redirect(`/admin/projects/${created.id}?created=1`);
  } catch (error) {
    if (isUniqueViolation(error)) return fail({ slug: "Another project already uses this slug." });
    throw error;
  }
}

export async function setProjectStatus(id: string, status: "DRAFT" | "PUBLISHED"): Promise<void> {
  await requireUser();
  const next = z.enum(["DRAFT", "PUBLISHED"]).parse(status);
  const existing = await prisma.project.findUnique({ where: { id: idSchema.parse(id) }, select: { publishedAt: true } });
  if (!existing) return;
  await prisma.project.update({ where: { id }, data: { status: next, publishedAt: next === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : existing.publishedAt } });
  refreshPublicContent();
}

export async function deleteProject(id: string): Promise<void> {
  await requireAdmin();
  await prisma.project.delete({ where: { id: idSchema.parse(id) } });
  refreshPublicContent();
  redirect("/admin/projects");
}
