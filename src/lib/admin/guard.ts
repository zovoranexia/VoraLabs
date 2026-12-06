import "server-only";
import type { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  /** True once the user finished two-factor enrolment. */
  totpEnabled: boolean;
}

/** ADMIN_REQUIRE_2FA=true: users without two-factor can only reach "My account" until they have set it up. Off by default. */
export const twoFactorRequired = (): boolean => process.env.ADMIN_REQUIRE_2FA === "true";

/**
 * The single authorisation entry point for admin pages, server actions and route handlers.
 * Never trusts the JWT alone: the user must still exist, be active, and the *current* DB role is used.
 * Pages redirect to the login screen; use `getAdminUser()` when you need to respond with 401/403 instead.
 */
export async function getAdminUser(): Promise<AdminUser | null> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, email: true, name: true, role: true, active: true, totpEnabledAt: true } });
  if (!user || !user.active) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role, totpEnabled: !!user.totpEnabledAt };
}

export interface RequireOptions {
  /** Let a user without two-factor through even when ADMIN_REQUIRE_2FA is on (the layout and "My account", where they enrol). */
  allowWithout2fa?: boolean;
}

export async function requireUser(opts: RequireOptions = {}): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  if (twoFactorRequired() && !user.totpEnabled && !opts.allowWithout2fa) redirect("/admin/account?setup2fa=1");
  return user;
}

/** ADMIN-only areas (settings, user management, deletes, exports). Editors get redirected to the dashboard. */
export async function requireAdmin(opts: RequireOptions = {}): Promise<AdminUser> {
  const user = await requireUser(opts);
  if (user.role !== "ADMIN") redirect("/admin?denied=1");
  return user;
}

export const isAdmin = (user: Pick<AdminUser, "role">) => user.role === "ADMIN";
