"use server";

import { compare, hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { done, fail, str, type ActionState } from "@/lib/admin/forms";
import { requireUser } from "@/lib/admin/guard";
import { passwordSchema } from "@/lib/admin/password";
import {
  beginSetup,
  cancelSetup,
  clearSecondFactorAttempts,
  confirmSetup,
  disableTwoFactor,
  regenerateRecoveryCodes,
  takeSecondFactorAttempt,
  verifySecondFactor,
} from "@/lib/admin/two-factor";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

// Everything on "My account" stays reachable for a user who still has to set up two-factor (ADMIN_REQUIRE_2FA).
const ME = { allowWithout2fa: true } as const;

export async function updateProfile(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser(ME);
  const name = str(fd, "name");
  if (name.length < 2 || name.length > 100) return fail({ name: "Enter your name (2–100 characters)." });
  await prisma.user.update({ where: { id: me.id }, data: { name } });
  return done("Profile updated.");
}

export async function changePassword(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser(ME);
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

// ── Two-factor authentication ───────────────────────────────────────────────────

/** Creates a fresh secret and shows its QR code on the page. */
export async function startTwoFactorSetup(): Promise<void> {
  const me = await requireUser(ME);
  await beginSetup(me.id);
  revalidatePath("/admin/account");
}

export async function cancelTwoFactorSetup(): Promise<void> {
  const me = await requireUser(ME);
  await cancelSetup(me.id);
  revalidatePath("/admin/account");
}

/** Step 2 of enrolment: the first code from the app proves the secret was scanned. Returns the recovery codes (shown once). */
export async function confirmTwoFactor(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser(ME);
  if (!takeSecondFactorAttempt(me.id)) return fail({}, "Too many attempts. Try again in a few minutes.");
  const codes = await confirmSetup(me.id, str(fd, "code"));
  if (!codes) return fail({ code: "That code is not valid. Check the time on your phone and try again." });
  clearSecondFactorAttempts(me.id);
  return { ok: true, message: "Two-factor authentication is on. Save your recovery codes now: they are shown only once.", recoveryCodes: codes };
}

/** Disabling or re-issuing recovery codes needs both factors, so a hijacked session alone cannot weaken the account. */
async function checkBothFactors(userId: string, fd: FormData): Promise<ActionState | null> {
  if (!rateLimit(`2fa-manage:${userId}`, 8, 15 * 60 * 1000).ok || !takeSecondFactorAttempt(userId)) return fail({}, "Too many attempts. Try again in a few minutes.");
  const password = typeof fd.get("password") === "string" ? (fd.get("password") as string) : "";
  const row = await prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  if (!row || !(await compare(password, row.passwordHash))) return fail({ password: "Current password is incorrect." });
  if (!(await verifySecondFactor(userId, str(fd, "code")))) return fail({ code: "That code is not valid." });
  clearSecondFactorAttempts(userId);
  return null;
}

export async function disableTwoFactorAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser(ME);
  const problem = await checkBothFactors(me.id, fd);
  if (problem) return problem;
  await disableTwoFactor(me.id);
  revalidatePath("/admin/account");
  return done("Two-factor authentication is off.");
}

export async function regenerateRecoveryCodesAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser(ME);
  const problem = await checkBothFactors(me.id, fd);
  if (problem) return problem;
  const codes = await regenerateRecoveryCodes(me.id);
  return { ok: true, message: "New recovery codes created. The old ones no longer work.", recoveryCodes: codes };
}
