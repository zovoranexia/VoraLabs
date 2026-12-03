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
}

/**
 * The single authorisation entry point for admin pages, server actions and route handlers.
 * Never trusts the JWT alone: the user must still exist, be active, and the *current* DB role is used.
 * Pages redirect to the login screen; use `getAdminUser()` when you need to respond with 401/403 instead.
 */
export async function getAdminUser(): Promise<AdminUser | null> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, email: true, name: true, role: true, active: true } });
  if (!user || !user.active) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export async function requireUser(): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  return user;
}

/** ADMIN-only areas (settings, user management, deletes, exports). Editors get redirected to the dashboard. */
export async function requireAdmin(): Promise<AdminUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/admin?denied=1");
  return user;
}

export const isAdmin = (user: Pick<AdminUser, "role">) => user.role === "ADMIN";
