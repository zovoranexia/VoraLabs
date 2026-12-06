import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";
import { signOutAction } from "./actions";

export const dynamic = "force-dynamic";

/** Every page under (panel) requires a signed-in, active user — the guard re-checks the database each request. */
export default async function PanelLayout({ children }: { children: ReactNode }) {
  // The layout lets a user without two-factor in (so they can reach "My account" to set it up); every page then applies the
  // ADMIN_REQUIRE_2FA gate itself through requireUser()/requireAdmin().
  const user = await requireUser({ allowWithout2fa: true });
  const [newLeads, unreadChats] = await Promise.all([
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.chatThread.aggregate({ where: { status: "OPEN" }, _sum: { unreadByTeam: true } }),
  ]);

  return (
    <AdminShell user={{ name: user.name, email: user.email, role: user.role }} badges={{ leads: newLeads, chat: unreadChats._sum.unreadByTeam ?? 0 }} signOutAction={signOutAction}>
      {children}
    </AdminShell>
  );
}
