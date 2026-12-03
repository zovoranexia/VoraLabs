import type { User } from "@prisma/client";
import { createUser, updateUser } from "@/app/admin/(panel)/users/actions";
import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, Section, Select, TextInput } from "@/components/admin/fields";

export function UserForm({ user }: { user?: Pick<User, "id" | "name" | "email" | "role" | "active"> }) {
  return (
    <AdminForm action={user ? updateUser.bind(null, user.id) : createUser} submitLabel={user ? "Save user" : "Create user"}>
      <Section title="Account">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label="Full name" name="name" defaultValue={user?.name} required />
          <TextInput label="Email (sign-in)" name="email" type="email" defaultValue={user?.email} required autoComplete="off" />
          <Select
            label="Role"
            name="role"
            defaultValue={user?.role ?? "EDITOR"}
            options={[
              { value: "EDITOR", label: "Editor — manage content & leads" },
              { value: "ADMIN", label: "Administrator — everything" },
            ]}
            hint="Editors cannot delete content, export leads, edit SEO/analytics settings or manage users."
          />
          <TextInput label={user ? "Reset password (optional)" : "Password"} name="password" type="password" autoComplete="new-password" required={!user} hint="10+ characters, letters plus a number or symbol." />
        </div>
        {user && <Checkbox label="Active" name="active" defaultChecked={user.active} hint="Deactivated users are signed out immediately and cannot sign in." />}
      </Section>
    </AdminForm>
  );
}
