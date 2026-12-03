import { PageHeader } from "@/components/admin/ui";
import { UserForm } from "@/components/admin/user-form";
import { requireAdmin } from "@/lib/admin/guard";

export const metadata = { title: "New user" };

export default async function NewUserPage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="New user" description="Share the password with the person through a secure channel and ask them to change it from My account." />
      <UserForm />
    </div>
  );
}
