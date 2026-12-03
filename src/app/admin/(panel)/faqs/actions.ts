"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { FAQ_GROUPS, idSchema, json, localizedSchema, refreshPublicContent } from "@/lib/admin/content";
import { done, fail, int, readLocalized, str, zodErrors, type ActionState } from "@/lib/admin/forms";
import { requireAdmin, requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  group: z.enum(FAQ_GROUPS),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  sortOrder: z.number().int().min(0).max(999),
  question: localizedSchema("Question", 250),
  answer: localizedSchema("Answer", 2000),
});

export async function saveFaq(id: string | null, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const parsed = schema.safeParse({
    group: str(fd, "group"),
    status: str(fd, "status") || "PUBLISHED",
    sortOrder: int(fd, "sortOrder", 50),
    question: readLocalized(fd, "question"),
    answer: readLocalized(fd, "answer"),
  });
  if (!parsed.success) return fail(zodErrors(parsed.error));
  const v = parsed.data;
  const data = { ...v, question: json(v.question), answer: json(v.answer) };

  if (id) {
    await prisma.faq.update({ where: { id: idSchema.parse(id) }, data });
    refreshPublicContent();
    return done("FAQ saved.");
  }
  const created = await prisma.faq.create({ data, select: { id: true } });
  refreshPublicContent();
  redirect(`/admin/faqs/${created.id}?created=1`);
}

export async function deleteFaq(id: string): Promise<void> {
  await requireAdmin();
  await prisma.faq.delete({ where: { id: idSchema.parse(id) } });
  refreshPublicContent();
  redirect("/admin/faqs");
}
