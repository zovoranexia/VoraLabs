"use server";

import { compare, hash } from "bcryptjs";
import { done, fail, str, type ActionState } from "@/lib/admin/forms";
import { requireUser } from "@/lib/admin/guard";
import { passwordSchema } from "@/lib/admin/password";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

export async function updateProfile(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const name = str(fd, "name");
  if (name.length < 2 || name.length > 100) return fail({ name: "Enter your name (2–100 characters)." });
  await prisma.user.update({ where: { id: me.id }, data: { name } });
  return done("Profile updated.");
}

export async function changePassword(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  if (!rateLimit(`pw-change:${me.id}`, 8, 15 * 60 * 1000).ok) return fail({}, "Too many attempts. Try again in a few minutes.");

  const current = typeof fd.get("current") === "string" ? (fd.get("current") as string) : "";
  const next = typeof fd.get("next") === "string" ? (fd.get("next") as string) : "";
  const confirm = typeof fd.get("confirm") === "string" ? (fd.get("confirm") as string) : "";

  const row = await prisma.user.findUnique({ where: { id: me.id }, select: { passwordHash: true } });
  if (!row || !(await compare(current, row.passwordHash))) return fail({ current: "Current password is incorrect." });
  const parsed = passwordSchema.safeParse(next);
  if (!parsed.success) return fail({ next: parsed.error.issues[0]?.message ?? "Invalid password" });
  if (next !== confirm) return fail({ confirm: "Passwords do not match." });
  if (next === current) return fail({ next: "Choose a password different from the current one." });

  await prisma.user.update({ where: { id: me.id }, data: { passwordHash: await hash(next, 12) } });
  return done("Password changed. Use the new password next time you sign in.");
}
