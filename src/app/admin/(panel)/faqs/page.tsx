import { Plus } from "lucide-react";
import Link from "next/link";
import { FAQ_GROUP_LABELS } from "@/components/admin/faq-form";
import { Badge, EmptyState, LinkButton, PageHeader, StatusBadge, Table, Td } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { pickText, translatedLocales } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "FAQ" };

export default async function FaqsPage() {
  await requireUser();
  const faqs = await prisma.faq.findMany({ orderBy: [{ group: "asc" }, { sortOrder: "asc" }] });
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="FAQ"
        description="Questions shown on the FAQ page (grouped, searchable)."
        actions={
          <LinkButton href="/admin/faqs/new">
            <Plus className="size-4" aria-hidden /> New FAQ
          </LinkButton>
        }
      />
      <Table head={["Question", "Group", "Languages", "Status", ""]} empty={faqs.length === 0 ? <EmptyState>No FAQs yet.</EmptyState> : undefined}>
        {faqs.map((f) => (
          <tr key={f.id}>
            <Td className="max-w-md">
              <Link href={`/admin/faqs/${f.id}`} className="line-clamp-2 font-bold hover:text-brand">
                {pickText(f.question, "en")}
              </Link>
            </Td>
            <Td>
              <Badge tone="gray">{FAQ_GROUP_LABELS[f.group as keyof typeof FAQ_GROUP_LABELS] ?? f.group}</Badge>
            </Td>
            <Td className="text-xs text-muted">{translatedLocales(f.answer).length}/6</Td>
            <Td>
              <StatusBadge published={f.status === "PUBLISHED"} />
            </Td>
            <Td className="text-right">
              <LinkButton href={`/admin/faqs/${f.id}`} variant="neutral">
                Edit
              </LinkButton>
            </Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
