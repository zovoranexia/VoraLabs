import { ShieldOff, Trash2 } from "lucide-react";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageHeader } from "@/components/admin/ui";
import { UserForm } from "@/components/admin/user-form";
import { requireAdmin } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";
import { deleteUser, resetTwoFactor } from "../actions";

export const metadata = { title: "Edit user" };

export default async function EditUserPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const me = await requireAdmin();
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const row = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, role: true, active: true, totpEnabledAt: true } });
  if (!row) notFound();
  const { totpEnabledAt, ...user } = row;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={user.name} description={user.email} />
      {created && <p role="status" className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-700">User created.</p>}
      <UserForm user={user} />
      <section className="mt-10 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-sm font-extrabold">Two-factor authentication</h2>
        {totpEnabledAt ? (
          <form action={resetTwoFactor.bind(null, user.id)} className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">On since {totpEnabledAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. Reset it only if this person lost their phone and recovery codes.</p>
            <ConfirmButton message="Turn off two-factor sign-in for this user? They can set it up again from My account.">
              <ShieldOff className="size-4" aria-hidden /> Reset two-factor
            </ConfirmButton>
          </form>
        ) : (
          <p className="mt-2 text-sm text-muted">Off. The user can turn it on from My account.</p>
        )}
      </section>
      {user.id !== me.id && (
        <form action={deleteUser.bind(null, user.id)} className="mt-10 border-t border-border pt-6">
          <ConfirmButton message="Delete this user? Their lead notes are kept but show as 'Deleted user'.">
            <Trash2 className="size-4" aria-hidden /> Delete user
          </ConfirmButton>
        </form>
      )}
    </div>
  );
}
