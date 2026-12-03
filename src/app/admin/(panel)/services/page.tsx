import { Plus } from "lucide-react";
import Link from "next/link";
import { Badge, EmptyState, LinkButton, PageHeader, SERVICE_LABEL, StatusBadge, Table, Td } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { pickText } from "@/lib/content-types";
import { formatUsd } from "@/lib/currency";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Service packages" };

export default async function ServicesPage() {
  await requireUser();
  const services = await prisma.servicePackage.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Service packages"
        description="The four USD pricing tiers shown on the homepage."
        actions={
          <LinkButton href="/admin/services/new">
            <Plus className="size-4" aria-hidden /> New package
          </LinkButton>
        }
      />
      <Table head={["Package", "Type", "Starting price", "Delivery", "Status", ""]} empty={services.length === 0 ? <EmptyState>No packages yet.</EmptyState> : undefined}>
        {services.map((s) => (
          <tr key={s.id}>
            <Td>
              <Link href={`/admin/services/${s.id}`} className="font-bold hover:text-brand">
                {pickText(s.name, "en")}
              </Link>{" "}
              {s.popular && <Badge tone="orange">Most popular</Badge>}
            </Td>
            <Td>{SERVICE_LABEL[s.type]}</Td>
            <Td className="font-semibold">{formatUsd(s.priceUsd)}</Td>
            <Td>
              {s.deliveryMinDays}–{s.deliveryMaxDays} days
            </Td>
            <Td>
              <StatusBadge published={s.status === "PUBLISHED"} />
            </Td>
            <Td className="text-right">
              <LinkButton href={`/admin/services/${s.id}`} variant="neutral">
                Edit
              </LinkButton>
            </Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
