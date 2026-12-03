import { Plus, Star } from "lucide-react";
import Link from "next/link";
import { EmptyState, LinkButton, PageHeader, StatusBadge, Table, Td } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { pickText } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Testimonials" };

export default async function TestimonialsPage() {
  await requireUser();
  const items = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" }, include: { project: { select: { title: true } } } });
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Testimonials"
        description="Client reviews shown on the homepage carousel."
        actions={
          <LinkButton href="/admin/testimonials/new">
            <Plus className="size-4" aria-hidden /> New testimonial
          </LinkButton>
        }
      />
      <Table head={["Reviewer", "Quote", "Rating", "Project", "Status", ""]} empty={items.length === 0 ? <EmptyState>No testimonials yet.</EmptyState> : undefined}>
        {items.map((t) => (
          <tr key={t.id}>
            <Td>
              <Link href={`/admin/testimonials/${t.id}`} className="font-bold hover:text-brand">
                {t.authorName}
              </Link>
              <p className="text-xs text-muted">{t.company}</p>
            </Td>
            <Td className="max-w-sm truncate text-muted">{pickText(t.quote, "en")}</Td>
            <Td>
              <span className="inline-flex items-center gap-1 font-bold">
                {t.rating} <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
              </span>
            </Td>
            <Td className="text-xs text-muted">{t.project ? pickText(t.project.title, "en") : "—"}</Td>
            <Td>
              <StatusBadge published={t.status === "PUBLISHED"} />
            </Td>
            <Td className="text-right">
              <LinkButton href={`/admin/testimonials/${t.id}`} variant="neutral">
                Edit
              </LinkButton>
            </Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
