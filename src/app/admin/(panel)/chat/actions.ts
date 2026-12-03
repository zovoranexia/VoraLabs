"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { done, fail, str, type ActionState } from "@/lib/admin/forms";
import { requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";

const idSchema = z.string().min(5).max(40);

export async function markThreadRead(threadId: string): Promise<void> {
  await requireUser();
  await prisma.chatThread.update({ where: { id: idSchema.parse(threadId) }, data: { unreadByTeam: 0 } });
  revalidatePath("/admin/chat");
}

/** Team reply — shown to the visitor the next time their chat drawer polls. */
export async function replyToThread(threadId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const id = idSchema.parse(threadId);
  const body = str(formData, "body");
  if (!body) return fail({ body: "Write a reply first." });
  if (body.length > 2000) return fail({ body: "Replies are limited to 2,000 characters." });

  await prisma.$transaction([
    prisma.chatMessage.create({ data: { threadId: id, sender: "TEAM", body } }),
    prisma.chatThread.update({ where: { id }, data: { lastMessageAt: new Date(), unreadByTeam: 0, status: "OPEN" } }),
  ]);
  revalidatePath("/admin/chat");
  return done("Reply sent.");
}

export async function setThreadStatus(threadId: string, status: "OPEN" | "CLOSED"): Promise<void> {
  await requireUser();
  await prisma.chatThread.update({ where: { id: idSchema.parse(threadId) }, data: { status: z.enum(["OPEN", "CLOSED"]).parse(status) } });
  revalidatePath("/admin/chat");
}
