import { Plus } from "lucide-react";
import Link from "next/link";
import { Badge, LinkButton, PageHeader, Table, Td } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";
import { formatDili } from "@/lib/time";

export const metadata = { title: "Users" };

export default async function UsersPage() {
  const me = await requireAdmin();
  const users = await prisma.user.findMany({ orderBy: [{ role: "asc" }, { createdAt: "asc" }] });
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Users"
        description="Team members who can sign in to this CMS."
        actions={
          <LinkButton href="/admin/users/new">
            <Plus className="size-4" aria-hidden /> New user
          </LinkButton>
        }
      />
      <Table head={["Name", "Role", "Status", "Last sign-in (Dili)", ""]}>
        {users.map((u) => (
          <tr key={u.id}>
            <Td>
              <Link href={`/admin/users/${u.id}`} className="font-bold hover:text-brand">
                {u.name}
              </Link>
              {u.id === me.id && <span className="ml-2 text-xs text-muted">(you)</span>}
              <p className="text-xs text-muted">{u.email}</p>
            </Td>
            <Td>
              <Badge tone={u.role === "ADMIN" ? "violet" : "blue"}>{u.role === "ADMIN" ? "Administrator" : "Editor"}</Badge>
            </Td>
            <Td>
              <Badge tone={u.active ? "green" : "gray"}>{u.active ? "Active" : "Deactivated"}</Badge>
            </Td>
            <Td className="text-xs text-muted">{u.lastLoginAt ? formatDili(u.lastLoginAt) : "Never"}</Td>
            <Td className="text-right">
              <LinkButton href={`/admin/users/${u.id}`} variant="neutral">
                Edit
              </LinkButton>
            </Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
