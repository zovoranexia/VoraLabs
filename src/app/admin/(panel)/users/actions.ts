"use server";

import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { idSchema } from "@/lib/admin/content";
import { bool, done, fail, isUniqueViolation, str, zodErrors, type ActionState } from "@/lib/admin/forms";
import { requireAdmin } from "@/lib/admin/guard";
import { passwordSchema } from "@/lib/admin/password";
import { disableTwoFactor } from "@/lib/admin/two-factor";
import { prisma } from "@/lib/prisma";

const baseSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  role: z.enum(["ADMIN", "EDITOR"]),
  active: z.boolean(),
});

export async function createUser(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = baseSchema.extend({ password: passwordSchema }).safeParse({ name: str(fd, "name"), email: str(fd, "email"), role: str(fd, "role") || "EDITOR", active: true, password: str(fd, "password") });
  if (!parsed.success) return fail(zodErrors(parsed.error));
  const { password, ...rest } = parsed.data;
  try {
    const user = await prisma.user.create({ data: { ...rest, passwordHash: await hash(password, 12) }, select: { id: true } });
    redirect(`/admin/users/${user.id}?created=1`);
  } catch (error) {
    if (isUniqueViolation(error)) return fail({ email: "A user with this email already exists." });
    throw error;
  }
}

/** Guards against locking everyone out: the last active administrator cannot be demoted or deactivated. */
async function assertNotLastAdmin(userId: string) {
  const otherAdmins = await prisma.user.count({ where: { role: "ADMIN", active: true, id: { not: userId } } });
  return otherAdmins > 0;
}

export async function updateUser(userId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  const id = idSchema.parse(userId);
  const newPassword = str(fd, "password");
  const parsed = baseSchema.safeParse({ name: str(fd, "name"), email: str(fd, "email"), role: str(fd, "role"), active: bool(fd, "active") });
  if (!parsed.success) return fail(zodErrors(parsed.error));
  const pw = newPassword ? passwordSchema.safeParse(newPassword) : null;
  if (pw && !pw.success) return fail({ password: pw.error.issues[0]?.message ?? "Invalid password" });

  const target = await prisma.user.findUnique({ where: { id }, select: { role: true, active: true } });
  if (!target) return fail({}, "User not found.");
  const losingAdmin = target.role === "ADMIN" && target.active && (parsed.data.role !== "ADMIN" || !parsed.data.active);
  if (losingAdmin && !(await assertNotLastAdmin(id))) return fail({ role: "This is the last active administrator — promote another user first." });
  if (id === me.id && !parsed.data.active) return fail({ active: "You cannot deactivate your own account." });

  try {
    await prisma.user.update({ where: { id }, data: { ...parsed.data, ...(pw?.success ? { passwordHash: await hash(pw.data, 12) } : {}) } });
  } catch (error) {
    if (isUniqueViolation(error)) return fail({ email: "A user with this email already exists." });
    throw error;
  }
  return done(pw?.success ? "User updated and password reset." : "User updated.");
}

/** Lets an administrator switch off another person's two-factor sign-in (lost phone and recovery codes). They can enrol again afterwards. */
export async function resetTwoFactor(userId: string): Promise<void> {
  await requireAdmin();
  const id = idSchema.parse(userId);
  await disableTwoFactor(id);
  revalidatePath(`/admin/users/${id}`);
}

export async function deleteUser(userId: string): Promise<void> {
  const me = await requireAdmin();
  const id = idSchema.parse(userId);
  if (id === me.id) throw new Error("You cannot delete your own account.");
  const target = await prisma.user.findUnique({ where: { id }, select: { role: true, active: true } });
  if (target?.role === "ADMIN" && target.active && !(await assertNotLastAdmin(id))) throw new Error("Cannot delete the last active administrator.");
  await prisma.user.delete({ where: { id } });
  redirect("/admin/users");
}
