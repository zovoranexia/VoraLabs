import { AdminForm } from "@/components/admin/admin-form";
import { Section, TextInput } from "@/components/admin/fields";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { changePassword, updateProfile } from "./actions";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const me = await requireUser();
  return (
    <div className="mx-auto max-w-3xl space-y-12">
      <div>
        <PageHeader title="My account" description={`${me.email} · ${me.role === "ADMIN" ? "Administrator" : "Editor"}`} />
        <AdminForm action={updateProfile} submitLabel="Save profile">
          <Section title="Profile">
            <TextInput label="Display name" name="name" defaultValue={me.name} required />
          </Section>
        </AdminForm>
      </div>
      <AdminForm action={changePassword} submitLabel="Change password" resetOnSuccess>
        <Section title="Change password" description="Use a long, unique password. Seeded development passwords should be replaced before going live.">
          <TextInput label="Current password" name="current" type="password" autoComplete="current-password" required />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextInput label="New password" name="next" type="password" autoComplete="new-password" required hint="10+ characters, letters plus a number or symbol." />
            <TextInput label="Confirm new password" name="confirm" type="password" autoComplete="new-password" required />
          </div>
        </Section>
      </AdminForm>
    </div>
  );
}
