"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { z } from "zod";
import { BLOG_CATEGORIES, idSchema, json, localizedSchema, optionalLocalizedSchema, refreshPublicContent, slugFrom, slugSchema, wordCount } from "@/lib/admin/content";
import { csv, done, fail, int, isUniqueViolation, readLocalized, str, zodErrors, type ActionState } from "@/lib/admin/forms";
import { requireAdmin, requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  slug: slugSchema,
  status: z.enum(["DRAFT", "PUBLISHED"]),
  category: z.enum(BLOG_CATEGORIES),
  title: localizedSchema("Title", 160),
  excerpt: localizedSchema("Excerpt", 320),
  content: localizedSchema("Content", 60_000),
  coverImage: z.string().trim().min(1, "A cover image is required").max(500).regex(/^(\/|https?:\/\/)/, "Use an uploaded image or full https:// URL"),
  authorName: z.string().trim().min(2, "Author is required").max(100),
  authorRole: z.string().trim().max(100),
  readingMinutes: z.number().int().min(1).max(120),
  tags: z.array(z.string().max(40)).max(12),
  seoTitle: optionalLocalizedSchema(120),
  seoDescription: optionalLocalizedSchema(300),
});

export async function saveBlogPost(id: string | null, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const title = readLocalized(fd, "title");
  const content = readLocalized(fd, "content");
  const parsed = schema.safeParse({
    slug: slugFrom(str(fd, "slug"), title.en),
    status: str(fd, "status") || "DRAFT",
    category: str(fd, "category"),
    title,
    excerpt: readLocalized(fd, "excerpt"),
    content,
    coverImage: str(fd, "coverImage"),
    authorName: str(fd, "authorName"),
    authorRole: str(fd, "authorRole"),
    // Reading time defaults to ~200 words/minute of the English text.
    readingMinutes: int(fd, "readingMinutes", Math.max(1, Math.round(wordCount(content.en) / 200))),
    tags: csv(fd, "tags"),
    seoTitle: readLocalized(fd, "seoTitle"),
    seoDescription: readLocalized(fd, "seoDescription"),
  });
  if (!parsed.success) return fail(zodErrors(parsed.error));
  const v = parsed.data;

  const data = {
    slug: v.slug,
    status: v.status,
    category: v.category,
    title: json(v.title),
    excerpt: json(v.excerpt),
    content: json(v.content),
    coverImage: v.coverImage,
    authorName: v.authorName,
    authorRole: v.authorRole || null,
    readingMinutes: v.readingMinutes,
    tags: v.tags,
    seoTitle: v.seoTitle ? json(v.seoTitle) : Prisma.JsonNull,
    seoDescription: v.seoDescription ? json(v.seoDescription) : Prisma.JsonNull,
  };

  try {
    if (id) {
      const existing = await prisma.blogPost.findUnique({ where: { id: idSchema.parse(id) }, select: { publishedAt: true } });
      if (!existing) return fail({}, "This post no longer exists.");
      await prisma.blogPost.update({ where: { id }, data: { ...data, publishedAt: v.status === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : existing.publishedAt } });
      refreshPublicContent();
      return done("Post saved.");
    }
    const created = await prisma.blogPost.create({ data: { ...data, publishedAt: v.status === "PUBLISHED" ? new Date() : null }, select: { id: true } });
    refreshPublicContent();
    redirect(`/admin/blog/${created.id}?created=1`);
  } catch (error) {
    if (isUniqueViolation(error)) return fail({ slug: "Another post already uses this slug." });
    throw error;
  }
}

export async function setPostStatus(id: string, status: "DRAFT" | "PUBLISHED"): Promise<void> {
  await requireUser();
  const next = z.enum(["DRAFT", "PUBLISHED"]).parse(status);
  const existing = await prisma.blogPost.findUnique({ where: { id: idSchema.parse(id) }, select: { publishedAt: true } });
  if (!existing) return;
  await prisma.blogPost.update({ where: { id }, data: { status: next, publishedAt: next === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : existing.publishedAt } });
  refreshPublicContent();
}

export async function deletePost(id: string): Promise<void> {
  await requireAdmin();
  await prisma.blogPost.delete({ where: { id: idSchema.parse(id) } });
  refreshPublicContent();
  redirect("/admin/blog");
}
