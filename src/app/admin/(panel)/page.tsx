import { CalendarClock, FolderKanban, Inbox, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Badge, Card, LEAD_SOURCE_LABEL, LEAD_STATUS_LABEL, LEAD_STATUS_TONE, PLATFORM_LABEL, PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";
import { formatDili } from "@/lib/time";

export const metadata = { title: "Dashboard" };

const DAY = 24 * 60 * 60 * 1000;

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser();
  const { denied } = await searchParams;
  const now = new Date();

  const [newLeads, leadsWeek, leadsMonth, activeProjects, draftProjects, upcoming, byStatus, bySource, recent, openChats] = await Promise.all([
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.lead.count({ where: { createdAt: { gte: new Date(now.getTime() - 7 * DAY) } } }),
    prisma.lead.count({ where: { createdAt: { gte: new Date(now.getTime() - 30 * DAY) } } }),
    prisma.project.count({ where: { status: "PUBLISHED" } }),
    prisma.project.count({ where: { status: "DRAFT" } }),
    prisma.booking.findMany({ where: { status: "CONFIRMED", startsAt: { gte: now } }, orderBy: { startsAt: "asc" }, take: 6 }),
    prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.lead.groupBy({ by: ["source"], where: { createdAt: { gte: new Date(now.getTime() - 30 * DAY) } }, _count: { _all: true } }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.chatThread.count({ where: { status: "OPEN", unreadByTeam: { gt: 0 } } }),
  ]);

  const count = (s: string) => byStatus.find((x) => x.status === s)?._count._all ?? 0;
  const total = byStatus.reduce((n, x) => n + x._count._all, 0);
  // Funnel = how many leads have reached (at least) each stage.
  const funnel = [
    { label: "All enquiries", value: total, color: "bg-sky-500" },
    { label: "Contacted", value: count("CONTACTED") + count("PROPOSAL_SENT") + count("NEGOTIATION") + count("WON"), color: "bg-violet-500" },
    { label: "Proposal sent", value: count("PROPOSAL_SENT") + count("NEGOTIATION") + count("WON"), color: "bg-amber-500" },
    { label: "Negotiation", value: count("NEGOTIATION") + count("WON"), color: "bg-orange-500" },
    { label: "Won", value: count("WON"), color: "bg-emerald-500" },
  ];
  const winRate = total > 0 ? Math.round((count("WON") / total) * 100) : 0;

  const kpis = [
    { label: "New leads", value: newLeads, sub: `${leadsWeek} in the last 7 days`, icon: Inbox, href: "/admin/leads?status=NEW", tone: "text-sky-600 bg-sky-100" },
    { label: "Upcoming consultations", value: upcoming.length, sub: upcoming[0] ? `Next: ${formatDili(upcoming[0].startsAt)}` : "Nothing scheduled", icon: CalendarClock, href: "/admin/bookings", tone: "text-violet-600 bg-violet-100" },
    { label: "Active portfolio items", value: activeProjects, sub: `${draftProjects} draft${draftProjects === 1 ? "" : "s"}`, icon: FolderKanban, href: "/admin/projects", tone: "text-emerald-600 bg-emerald-100" },
    { label: "Win rate", value: `${winRate}%`, sub: `${leadsMonth} leads in 30 days`, icon: TrendingUp, href: "/admin/leads", tone: "text-orange-600 bg-orange-100" },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title={`Welcome back, ${user.name.split(" ")[0]}`} description="Here is what is happening across leads, consultations and content." />

      {denied && <p role="alert" className="mb-6 rounded-xl border border-amber-400/40 bg-amber-50 p-4 text-sm font-semibold text-amber-800">That area is restricted to administrators.</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className="group rounded-2xl border border-border bg-card p-5 transition hover:border-brand hover:shadow-md">
            <div className="flex items-start justify-between">
              <p className="text-sm font-semibold text-muted">{k.label}</p>
              <span className={`flex size-9 items-center justify-center rounded-xl ${k.tone}`}>
                <k.icon className="size-5" aria-hidden />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tracking-tight">{k.value}</p>
            <p className="mt-1 text-xs text-muted">{k.sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="font-extrabold">Inquiry conversion funnel</h2>
            {openChats > 0 && (
              <Link href="/admin/chat" className="text-xs font-bold text-cta hover:underline">
                {openChats} chat{openChats === 1 ? "" : "s"} awaiting reply →
              </Link>
            )}
          </div>
          <ul className="mt-5 space-y-4">
            {funnel.map((f, i) => {
              const pct = total > 0 ? (f.value / total) * 100 : 0;
              const step = i > 0 && funnel[i - 1]!.value > 0 ? Math.round((f.value / funnel[i - 1]!.value) * 100) : null;
              return (
                <li key={f.label}>
                  <div className="mb-1.5 flex items-baseline justify-between text-sm">
                    <span className="font-semibold">{f.label}</span>
                    <span className="text-muted">
                      <strong className="text-foreground">{f.value}</strong>
                      {step !== null && <span className="ml-2 text-xs">({step}% of previous)</span>}
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-surface-strong" role="img" aria-label={`${f.label}: ${f.value}`}>
                    <div className={`h-full rounded-full ${f.color}`} style={{ width: `${Math.max(pct, f.value > 0 ? 3 : 0)}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-xs text-muted">Lost leads: {count("LOST")}. Counts are cumulative: a won lead also counts as contacted, proposed and negotiated.</p>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h2 className="font-extrabold">Upcoming consultations</h2>
          {upcoming.length === 0 ? (
            <p className="mt-6 text-sm text-muted">No consultations scheduled.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {upcoming.map((b) => (
                <li key={b.id} className="py-3">
                  <p className="text-sm font-bold">{formatDili(b.startsAt)}</p>
                  <p className="text-sm text-muted">
                    {b.name} · {PLATFORM_LABEL[b.platform]}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/bookings" className="mt-3 inline-block text-sm font-bold text-brand hover:underline">
            All consultations →
          </Link>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="font-extrabold">Latest leads</h2>
            <Link href="/admin/leads" className="text-sm font-bold text-brand hover:underline">
              View all →
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-6 text-sm text-muted">No leads yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {recent.map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leads/${l.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-brand">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold">{l.name}</span>
                      <span className="block truncate text-xs text-muted">
                        {LEAD_SOURCE_LABEL[l.source]} · {formatDili(l.createdAt)}
                      </span>
                    </span>
                    <Badge tone={LEAD_STATUS_TONE[l.status]}>{LEAD_STATUS_LABEL[l.status]}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h2 className="font-extrabold">Lead sources (30 days)</h2>
          {bySource.length === 0 ? (
            <p className="mt-6 text-sm text-muted">No data yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {bySource.map((s) => (
                <li key={s.source} className="flex items-center justify-between text-sm">
                  <span className="font-semibold">{LEAD_SOURCE_LABEL[s.source]}</span>
                  <span className="font-extrabold">{s._count._all}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
