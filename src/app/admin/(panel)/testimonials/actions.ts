"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { idSchema, json, localizedSchema, refreshPublicContent } from "@/lib/admin/content";
import { bool, done, fail, int, readLocalized, str, zodErrors, type ActionState } from "@/lib/admin/forms";
import { requireAdmin, requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  authorName: z.string().trim().min(2, "Name is required").max(100),
  jobTitle: localizedSchema("Job title", 100),
  company: z.string().trim().min(1, "Company is required").max(120),
  avatarUrl: z.string().trim().max(500).regex(/^(\/|https?:\/\/)/, "Use an uploaded image or full https:// URL").or(z.literal("")),
  rating: z.number().int().min(1).max(5),
  quote: localizedSchema("Quote", 600),
  projectId: idSchema.or(z.literal("")),
  verified: z.boolean(),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  sortOrder: z.number().int().min(0).max(999),
});

export async function saveTestimonial(id: string | null, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const parsed = schema.safeParse({
    authorName: str(fd, "authorName"),
    jobTitle: readLocalized(fd, "jobTitle"),
    company: str(fd, "company"),
    avatarUrl: str(fd, "avatarUrl"),
    rating: int(fd, "rating", 5),
    quote: readLocalized(fd, "quote"),
    projectId: str(fd, "projectId"),
    verified: bool(fd, "verified"),
    status: str(fd, "status") || "PUBLISHED",
    sortOrder: int(fd, "sortOrder", 50),
  });
  if (!parsed.success) return fail(zodErrors(parsed.error));
  const v = parsed.data;
  const data = { ...v, jobTitle: json(v.jobTitle), quote: json(v.quote), avatarUrl: v.avatarUrl || null, projectId: v.projectId || null };

  if (id) {
    await prisma.testimonial.update({ where: { id: idSchema.parse(id) }, data });
    refreshPublicContent();
    return done("Testimonial saved.");
  }
  const created = await prisma.testimonial.create({ data, select: { id: true } });
  refreshPublicContent();
  redirect(`/admin/testimonials/${created.id}?created=1`);
}

export async function deleteTestimonial(id: string): Promise<void> {
  await requireAdmin();
  await prisma.testimonial.delete({ where: { id: idSchema.parse(id) } });
  refreshPublicContent();
  redirect("/admin/testimonials");
}
