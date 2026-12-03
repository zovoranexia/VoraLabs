import { Trash2 } from "lucide-react";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageHeader } from "@/components/admin/ui";
import { UserForm } from "@/components/admin/user-form";
import { requireAdmin } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";
import { deleteUser } from "../actions";

export const metadata = { title: "Edit user" };

export default async function EditUserPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const me = await requireAdmin();
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, role: true, active: true } });
  if (!user) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={user.name} description={user.email} />
      {created && <p role="status" className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-700">User created.</p>}
      <UserForm user={user} />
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
