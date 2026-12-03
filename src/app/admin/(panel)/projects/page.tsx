import { ExternalLink, Plus } from "lucide-react";
import Link from "next/link";
import { SubmitButton } from "@/components/admin/admin-form";
import { Badge, EmptyState, LinkButton, PageHeader, StatusBadge, Table, Td } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { pickText } from "@/lib/content-types";
import { formatUsd } from "@/lib/currency";
import { prisma } from "@/lib/prisma";
import { formatDiliDate } from "@/lib/time";
import { setProjectStatus } from "./actions";

export const metadata = { title: "Portfolio" };

export default async function ProjectsPage() {
  await requireUser();
  const projects = await prisma.project.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], include: { category: { select: { slug: true } } } });

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Portfolio"
        description="Case studies shown in the portfolio grid and live preview viewer."
        actions={
          <LinkButton href="/admin/projects/new">
            <Plus className="size-4" aria-hidden /> New project
          </LinkButton>
        }
      />
      <Table head={["Project", "Category", "Price", "Status", "Updated (Dili)", ""]} empty={projects.length === 0 ? <EmptyState>No projects yet.</EmptyState> : undefined}>
        {projects.map((p) => {
          const published = p.status === "PUBLISHED";
          return (
            <tr key={p.id} className="hover:bg-surface/60">
              <Td>
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.previewImage} alt="" className="h-12 w-20 shrink-0 rounded-lg border border-border object-cover object-top" />
                  <div className="min-w-0">
                    <Link href={`/admin/projects/${p.id}`} className="block truncate font-bold hover:text-brand">
                      {pickText(p.title, "en")}
                    </Link>
                    <p className="truncate text-xs text-muted">/{p.slug}</p>
                  </div>
                </div>
              </Td>
              <Td>
                <Badge tone="gray">{p.category.slug}</Badge> {p.featured && <Badge tone="orange">Featured</Badge>}
              </Td>
              <Td className="font-semibold">{formatUsd(p.priceUsd)}</Td>
              <Td>
                <StatusBadge published={published} />
              </Td>
              <Td className="whitespace-nowrap text-xs text-muted">{formatDiliDate(p.updatedAt)}</Td>
              <Td>
                <div className="flex items-center justify-end gap-2">
                  {published && (
                    <a href={`/en/portfolio/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label="View on site" className="inline-flex size-9 items-center justify-center rounded-lg border border-border hover:border-brand hover:text-brand">
                      <ExternalLink className="size-4" aria-hidden />
                    </a>
                  )}
                  <form action={setProjectStatus.bind(null, p.id, published ? "DRAFT" : "PUBLISHED")}>
                    <SubmitButton variant="neutral" className="h-9 px-3">
                      {published ? "Unpublish" : "Publish"}
                    </SubmitButton>
                  </form>
                  <LinkButton href={`/admin/projects/${p.id}`} variant="neutral">
                    Edit
                  </LinkButton>
                </div>
              </Td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}
