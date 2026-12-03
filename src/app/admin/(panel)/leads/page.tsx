import { Download, Search } from "lucide-react";
import Link from "next/link";
import { Badge, EmptyState, LEAD_SOURCE_LABEL, LEAD_STATUS_LABEL, LinkButton, PageHeader, SERVICE_LABEL, Table, Td } from "@/components/admin/ui";
import { StatusSelect } from "@/components/admin/status-select";
import { requireUser } from "@/lib/admin/guard";
import { LEAD_SOURCES, LEAD_STATUSES, leadWhere, type LeadFilterParams } from "@/lib/admin/leads";
import { formatUsd } from "@/lib/currency";
import { prisma } from "@/lib/prisma";
import { formatDili } from "@/lib/time";
import { cn } from "@/lib/utils";
import { updateLeadStatus } from "./actions";

export const metadata = { title: "Leads" };

const PAGE_SIZE = 25;
const STATUSES = LEAD_STATUSES;
const SOURCES = LEAD_SOURCES;
type Params = LeadFilterParams;

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const user = await requireUser();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const where = leadWhere(params);

  const [leads, total, counts] = await Promise.all([
    prisma.lead.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, include: { _count: { select: { notes: true } } } }),
    prisma.lead.count({ where }),
    prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const all = counts.reduce((n, c) => n + c._count._all, 0);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const href = (over: Partial<Params>) => {
    const sp = new URLSearchParams();
    const merged = { ...params, ...over };
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    const qs = sp.toString();
    return `/admin/leads${qs ? `?${qs}` : ""}`;
  };
  const exportQuery = new URLSearchParams(Object.entries({ status: params.status, source: params.source, q: params.q }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Leads"
        description="Every quote request, estimator submission, consultation booking and live-chat contact in one pipeline."
        actions={
          user.role === "ADMIN" ? (
            <a href={`/admin/leads/export${exportQuery ? `?${exportQuery}` : ""}`} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition hover:border-brand hover:text-brand">
              <Download className="size-4" aria-hidden /> Export CSV
            </a>
          ) : undefined
        }
      />

      {/* pipeline */}
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Pipeline stage">
        <Link href={href({ status: undefined, page: undefined })} className={cn("rounded-full border px-4 py-2 text-sm font-semibold", !params.status ? "border-brand bg-brand text-white" : "border-border bg-card hover:border-brand")}>
          All <span className="ml-1 opacity-70">{all}</span>
        </Link>
        {STATUSES.map((s) => (
          <Link key={s} href={href({ status: s, page: undefined })} className={cn("rounded-full border px-4 py-2 text-sm font-semibold", params.status === s ? "border-brand bg-brand text-white" : "border-border bg-card hover:border-brand")}>
            {LEAD_STATUS_LABEL[s]} <span className="ml-1 opacity-70">{counts.find((c) => c.status === s)?._count._all ?? 0}</span>
          </Link>
        ))}
      </div>

      <form className="mb-6 flex flex-wrap gap-3" role="search">
        {params.status && <input type="hidden" name="status" value={params.status} />}
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">Search leads</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input name="q" defaultValue={params.q} placeholder="Search name, email, company, phone or brief…" className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-sm outline-none focus:border-brand" />
        </label>
        <select name="source" defaultValue={params.source ?? ""} aria-label="Source" className="h-11 rounded-xl border border-border bg-card px-3 text-sm font-semibold outline-none focus:border-brand">
          <option value="">All sources</option>
          {SOURCES.map((s) => (
            <option key={s} value={s}>
              {LEAD_SOURCE_LABEL[s]}
            </option>
          ))}
        </select>
        <button type="submit" className="h-11 rounded-xl bg-navy px-5 text-sm font-bold text-white hover:bg-slate-800">
          Filter
        </button>
      </form>

      <Table head={["Received (Dili)", "Contact", "Source", "Request", "Status", ""]} empty={leads.length === 0 ? <EmptyState>No leads match these filters.</EmptyState> : undefined}>
        {leads.map((l) => (
          <tr key={l.id} className="hover:bg-surface/60">
            <Td className="whitespace-nowrap text-xs text-muted">{formatDili(l.createdAt)}</Td>
            <Td>
              <Link href={`/admin/leads/${l.id}`} className="font-bold hover:text-brand">
                {l.name}
              </Link>
              <p className="text-xs text-muted">
                {l.company ? `${l.company} · ` : ""}
                {l.email}
              </p>
            </Td>
            <Td>
              <Badge tone="gray">{LEAD_SOURCE_LABEL[l.source]}</Badge>
            </Td>
            <Td className="text-xs">
              {l.serviceType ? SERVICE_LABEL[l.serviceType] : "—"}
              {l.budgetUsd ? <span className="block text-muted">Budget {formatUsd(l.budgetUsd)}</span> : null}
            </Td>
            <Td>
              <StatusSelect leadId={l.id} value={l.status} action={updateLeadStatus} />
            </Td>
            <Td className="whitespace-nowrap text-right">
              {l._count.notes > 0 && <span className="mr-3 text-xs text-muted">{l._count.notes} note{l._count.notes === 1 ? "" : "s"}</span>}
              <Link href={`/admin/leads/${l.id}`} className="text-sm font-bold text-brand hover:underline">
                Open
              </Link>
            </Td>
          </tr>
        ))}
      </Table>

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm">
          <p className="text-muted">
            Page {page} of {pages} · {total} leads
          </p>
          <div className="flex gap-2">
            {page > 1 && <LinkButton href={href({ page: String(page - 1) })} variant="neutral">Previous</LinkButton>}
            {page < pages && <LinkButton href={href({ page: String(page + 1) })} variant="neutral">Next</LinkButton>}
          </div>
        </nav>
      )}
    </div>
  );
}
