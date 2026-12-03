"use server";

import { LeadStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { done, fail, str, type ActionState } from "@/lib/admin/forms";
import { requireAdmin, requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";

const idSchema = z.string().min(5).max(40);

/** Pipeline move (NEW → CONTACTED → PROPOSAL_SENT → NEGOTIATION → WON / LOST). Editors and admins. */
export async function updateLeadStatus(leadId: string, status: LeadStatus): Promise<void> {
  await requireUser();
  const id = idSchema.parse(leadId);
  const next = z.nativeEnum(LeadStatus).parse(status);
  await prisma.lead.update({ where: { id }, data: { status: next } });
  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath("/admin");
}

export async function addLeadNote(leadId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const id = idSchema.parse(leadId);
  const body = str(formData, "body");
  if (body.length < 1) return fail({ body: "Write a note first." });
  if (body.length > 4000) return fail({ body: "Notes are limited to 4,000 characters." });

  await prisma.leadNote.create({ data: { leadId: id, authorId: user.id, body } });
  revalidatePath(`/admin/leads/${id}`);
  return done("Note added.");
}

/** Destructive → administrators only. */
export async function deleteLead(leadId: string): Promise<void> {
  await requireAdmin();
  await prisma.lead.delete({ where: { id: idSchema.parse(leadId) } });
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
  redirect("/admin/leads");
}
