import { ExternalLink, Plus } from "lucide-react";
import Link from "next/link";
import { SubmitButton } from "@/components/admin/admin-form";
import { BLOG_CATEGORY_LABELS } from "@/components/admin/blog-form";
import { Badge, EmptyState, LinkButton, PageHeader, StatusBadge, Table, Td } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { pickText } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";
import { formatDiliDate } from "@/lib/time";
import { setPostStatus } from "./actions";

export const metadata = { title: "Blog" };

export default async function BlogAdminPage() {
  await requireUser();
  const posts = await prisma.blogPost.findMany({ orderBy: [{ publishedAt: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }] });
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Blog"
        description="Articles for the SEO-optimised blog."
        actions={
          <LinkButton href="/admin/blog/new">
            <Plus className="size-4" aria-hidden /> New post
          </LinkButton>
        }
      />
      <Table head={["Post", "Category", "Published (Dili)", "Status", ""]} empty={posts.length === 0 ? <EmptyState>No posts yet.</EmptyState> : undefined}>
        {posts.map((p) => {
          const published = p.status === "PUBLISHED";
          return (
            <tr key={p.id}>
              <Td className="max-w-md">
                <Link href={`/admin/blog/${p.id}`} className="line-clamp-2 font-bold hover:text-brand">
                  {pickText(p.title, "en")}
                </Link>
                <p className="text-xs text-muted">/{p.slug}</p>
              </Td>
              <Td>
                <Badge tone="gray">{BLOG_CATEGORY_LABELS[p.category as keyof typeof BLOG_CATEGORY_LABELS] ?? p.category}</Badge>
              </Td>
              <Td className="whitespace-nowrap text-xs text-muted">{p.publishedAt ? formatDiliDate(p.publishedAt) : "—"}</Td>
              <Td>
                <StatusBadge published={published} />
              </Td>
              <Td>
                <div className="flex items-center justify-end gap-2">
                  {published && (
                    <a href={`/en/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label="View on site" className="inline-flex size-9 items-center justify-center rounded-lg border border-border hover:border-brand hover:text-brand">
                      <ExternalLink className="size-4" aria-hidden />
                    </a>
                  )}
                  <form action={setPostStatus.bind(null, p.id, published ? "DRAFT" : "PUBLISHED")}>
                    <SubmitButton variant="neutral" className="h-9 px-3">
                      {published ? "Unpublish" : "Publish"}
                    </SubmitButton>
                  </form>
                  <LinkButton href={`/admin/blog/${p.id}`} variant="neutral">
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
