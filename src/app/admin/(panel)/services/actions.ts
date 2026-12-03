"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { idSchema, json, localizedSchema, refreshPublicContent, slugFrom, slugSchema } from "@/lib/admin/content";
import { bool, done, fail, int, isUniqueViolation, readLocalized, readLocalizedList, str, zodErrors, type ActionState } from "@/lib/admin/forms";
import { requireAdmin, requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";

const schema = z
  .object({
    slug: slugSchema,
    type: z.enum(["LANDING_PAGE", "COMPANY_PROFILE", "ECOMMERCE", "CUSTOM_WEB_APP"]),
    status: z.enum(["DRAFT", "PUBLISHED"]),
    popular: z.boolean(),
    sortOrder: z.number().int().min(0).max(999),
    name: localizedSchema("Name", 80),
    tagline: localizedSchema("Tagline", 200),
    features: z.array(localizedSchema("Feature", 200)).min(1, "Add at least one feature").max(20),
    priceUsd: z.number().int().min(0, "Price must be 0 or more").max(1_000_000),
    deliveryMinDays: z.number().int().min(1).max(365),
    deliveryMaxDays: z.number().int().min(1).max(365),
  })
  .refine((v) => v.deliveryMaxDays >= v.deliveryMinDays, { path: ["deliveryMaxDays"], message: "Max days must be ≥ min days" });

export async function saveService(id: string | null, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const name = readLocalized(fd, "name");
  const parsed = schema.safeParse({
    slug: slugFrom(str(fd, "slug"), name.en),
    type: str(fd, "type"),
    status: str(fd, "status") || "PUBLISHED",
    popular: bool(fd, "popular"),
    sortOrder: int(fd, "sortOrder", 10),
    name,
    tagline: readLocalized(fd, "tagline"),
    features: readLocalizedList(fd, "features"),
    priceUsd: int(fd, "priceUsd", 0),
    deliveryMinDays: int(fd, "deliveryMinDays", 7),
    deliveryMaxDays: int(fd, "deliveryMaxDays", 14),
  });
  if (!parsed.success) return fail(zodErrors(parsed.error));
  const v = parsed.data;
  const data = { ...v, name: json(v.name), tagline: json(v.tagline), features: json(v.features) };

  try {
    if (id) {
      await prisma.servicePackage.update({ where: { id: idSchema.parse(id) }, data });
      refreshPublicContent();
      return done("Service package saved.");
    }
    const created = await prisma.servicePackage.create({ data, select: { id: true } });
    refreshPublicContent();
    redirect(`/admin/services/${created.id}?created=1`);
  } catch (error) {
    if (isUniqueViolation(error)) return fail({ type: "A package for this website type (or slug) already exists — one package per type. Edit that one instead." });
    throw error;
  }
}

export async function deleteService(id: string): Promise<void> {
  await requireAdmin();
  await prisma.servicePackage.delete({ where: { id: idSchema.parse(id) } });
  refreshPublicContent();
  redirect("/admin/services");
}
