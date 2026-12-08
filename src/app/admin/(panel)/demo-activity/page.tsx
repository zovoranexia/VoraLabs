import { Download, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Badge, Card, EmptyState, LinkButton, PageHeader, Table, Td } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/guard";
import { demoActivityWhere, periodDays, PERIODS, type DemoActivityFilterParams } from "@/lib/admin/demo-activity";
import { pickText } from "@/lib/content-types";
import { DEMO_EVENT_LABEL, DEMO_EVENTS, logFullIp, retentionDays, type DemoEvent } from "@/lib/demo-activity";
import { prisma } from "@/lib/prisma";
import { formatDili } from "@/lib/time";
import { cn } from "@/lib/utils";

export const metadata = { title: "Demo activity" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 30;
type Params = DemoActivityFilterParams;

const eventLabel = (e: string) => DEMO_EVENT_LABEL[e as DemoEvent] ?? e;

export default async function DemoActivityPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdmin();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const days = periodDays(params);
  const where = demoActivityWhere(params);

  const [rows, total, byEvent, byProjectEvent, viewers, devices, countries, projects] = await Promise.all([
    prisma.demoVisit.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.demoVisit.count({ where }),
    prisma.demoVisit.groupBy({ by: ["event"], where, _count: { _all: true } }),
    prisma.demoVisit.groupBy({ by: ["projectSlug", "event"], where, _count: { _all: true }, _max: { createdAt: true } }),
    // visitorHash is salted per day, so this counts unique visitor-days.
    prisma.demoVisit.groupBy({ by: ["projectSlug", "visitorHash"], where: { ...where, event: "view" } }),
    prisma.demoVisit.groupBy({ by: ["device"], where, _count: { _all: true }, orderBy: { _count: { device: "desc" } } }),
    prisma.demoVisit.groupBy({ by: ["country"], where: { ...where, country: { not: null } }, _count: { _all: true }, orderBy: { _count: { country: "desc" } }, take: 6 }),
    prisma.project.findMany({ select: { slug: true, title: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  const titleOf = new Map(projects.map((p) => [p.slug, pickText(p.title, "en") || p.slug]));
  const count = (event: DemoEvent) => byEvent.find((e) => e.event === event)?._count._all ?? 0;
  const uniqueVisitors = new Set(viewers.map((v) => v.visitorHash)).size;

  // one row per demo
  const perProject = new Map<string, { views: number; newTabs: number; logins: number; copies: number; unique: Set<string>; last: Date | null }>();
  const slot = (slug: string) => {
    let s = perProject.get(slug);
    if (!s) perProject.set(slug, (s = { views: 0, newTabs: 0, logins: 0, copies: 0, unique: new Set(), last: null }));
    return s;
  };
  for (const r of byProjectEvent) {
    const s = slot(r.projectSlug);
    const n = r._count._all;
    if (r.event === "view") s.views += n;
    else if (r.event === "open_new_tab") s.newTabs += n;
    else if (r.event === "show_logins") s.logins += n;
    else if (r.event === "copy_login") s.copies += n;
    if (r._max.createdAt && (!s.last || r._max.createdAt > s.last)) s.last = r._max.createdAt;
  }
  for (const v of viewers) slot(v.projectSlug).unique.add(v.visitorHash);
  const ranking = [...perProject.entries()].sort((a, b) => b[1].views - a[1].views);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (over: Partial<Params>) => {
    const sp = new URLSearchParams();
    const merged = { ...params, ...over };
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    const qs = sp.toString();
    return `/admin/demo-activity${qs ? `?${qs}` : ""}`;
  };
  const exportQuery = new URLSearchParams(Object.entries({ project: params.project, days: params.days, event: params.event, bots: params.bots }).filter(([, v]) => v) as [string, string][]).toString();

  const stats: { label: string; value: number; hint?: string }[] = [
    { label: "Demo views", value: count("view") },
    { label: "Unique visitors", value: uniqueVisitors, hint: "per day" },
    { label: "Opened in new tab", value: count("open_new_tab") },
    { label: "Looked at logins", value: count("show_logins") },
    { label: "Copied a login", value: count("copy_login") },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Demo activity"
        description="Who opens the live demos in the preview viewer: which demo, when, from where and on what device."
        actions={
          <a href={`/admin/demo-activity/export${exportQuery ? `?${exportQuery}` : ""}`} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition hover:border-brand hover:text-brand">
            <Download className="size-4" aria-hidden /> Export CSV
          </a>
        }
      />

      <p className="mb-6 flex items-start gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-muted">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
        <span>
          IP addresses are stored {logFullIp() ? <strong>in full</strong> : <strong>shortened</strong>} ({logFullIp() ? "DEMO_LOG_FULL_IP is on" : "last part removed, e.g. 203.0.113.0"}), records are deleted after {retentionDays()} days, and visitors who send Do-Not-Track or Global Privacy Control are not logged.
          Only the viewer page on this site is tracked; what visitors do inside a demo is not visible here. Mention this in your privacy policy.
        </span>
      </p>

      <form className="mb-6 flex flex-wrap items-center gap-3" role="search">
        <select name="project" defaultValue={params.project ?? ""} aria-label="Demo" className="h-11 min-w-48 rounded-xl border border-border bg-card px-3 text-sm font-semibold outline-none focus:border-brand">
          <option value="">All demos</option>
          {projects.map((p) => (
            <option key={p.slug} value={p.slug}>
              {titleOf.get(p.slug)}
            </option>
          ))}
        </select>
        <select name="days" defaultValue={String(days)} aria-label="Period" className="h-11 rounded-xl border border-border bg-card px-3 text-sm font-semibold outline-none focus:border-brand">
          {PERIODS.map((p) => (
            <option key={p.days} value={p.days}>
              Last {p.label}
            </option>
          ))}
        </select>
        <select name="event" defaultValue={params.event ?? ""} aria-label="Event" className="h-11 rounded-xl border border-border bg-card px-3 text-sm font-semibold outline-none focus:border-brand">
          <option value="">All events</option>
          {DEMO_EVENTS.map((e) => (
            <option key={e} value={e}>
              {eventLabel(e)}
            </option>
          ))}
        </select>
        <label className="flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-semibold">
          <input type="checkbox" name="bots" value="1" defaultChecked={params.bots === "1"} className="size-4 accent-brand" /> Include bots
        </label>
        <button type="submit" className="h-11 rounded-xl bg-navy px-5 text-sm font-bold text-white hover:bg-slate-800">
          Filter
        </button>
      </form>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-2xl font-extrabold">{s.value.toLocaleString("en-US")}</p>
            <p className="mt-1 text-xs font-semibold text-muted">
              {s.label}
              {s.hint ? <span className="font-normal"> · {s.hint}</span> : null}
            </p>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-muted">By demo</h2>
      <div className="mb-8">
        <Table head={["Demo", "Views", "Unique visitors", "New tab", "Looked at logins", "Copied login", "Last activity (Dili)"]} empty={ranking.length === 0 ? <EmptyState>No activity in this period yet.</EmptyState> : undefined}>
          {ranking.map(([slug, s]) => (
            <tr key={slug} className="hover:bg-surface/60">
              <Td>
                <Link href={href({ project: slug, page: undefined })} className="font-bold hover:text-brand">
                  {titleOf.get(slug) ?? slug}
                </Link>
              </Td>
              <Td className="font-bold">{s.views}</Td>
              <Td>{s.unique.size}</Td>
              <Td>{s.newTabs}</Td>
              <Td>{s.logins}</Td>
              <Td>{s.copies}</Td>
              <Td className="whitespace-nowrap text-xs text-muted">{s.last ? formatDili(s.last) : "—"}</Td>
            </tr>
          ))}
        </Table>
      </div>

      {(devices.length > 0 || countries.length > 0) && (
        <div className="mb-8 grid gap-4 md:grid-cols-2">
          <Card className="p-4">
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-muted">Devices</h2>
            <ul className="space-y-1.5 text-sm">
              {devices.map((d) => (
                <li key={d.device} className="flex justify-between">
                  <span className="capitalize">{d.device}</span>
                  <span className="font-bold">{d._count._all}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="p-4">
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-muted">Countries</h2>
            {countries.length === 0 ? (
              <p className="text-sm text-muted">Not available: the country comes from Cloudflare, so it only appears when the site is proxied by Cloudflare.</p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {countries.map((c) => (
                  <li key={c.country} className="flex justify-between">
                    <span>{c.country}</span>
                    <span className="font-bold">{c._count._all}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-muted">Recent activity</h2>
      <Table head={["When (Dili)", "Demo", "Event", "Visitor", "Device", "Came from", "Visitor ID"]} empty={rows.length === 0 ? <EmptyState>No activity matches these filters.</EmptyState> : undefined}>
        {rows.map((r) => (
          <tr key={r.id} className={cn("hover:bg-surface/60", r.isBot && "opacity-60")}>
            <Td className="whitespace-nowrap text-xs text-muted">{formatDili(r.createdAt)}</Td>
            <Td className="font-semibold">{titleOf.get(r.projectSlug) ?? r.projectSlug}</Td>
            <Td className="text-xs">
              {eventLabel(r.event)}
              {r.detail ? <span className="block text-muted">{r.detail}</span> : null}
            </Td>
            <Td className="whitespace-nowrap font-mono text-xs">
              {r.ip ?? "—"}
              {r.country ? <span className="ml-2 font-sans text-muted">{r.country}</span> : null}
            </Td>
            <Td className="text-xs">
              {r.isBot ? <Badge tone="amber">Bot</Badge> : [r.browser, r.os].filter(Boolean).join(" · ") || "—"}
              {!r.isBot && <span className="block capitalize text-muted">{r.device}</span>}
            </Td>
            <Td className="max-w-56 truncate text-xs text-muted" >{r.referrer ?? "direct"}</Td>
            <Td className="font-mono text-xs text-muted">{r.visitorHash.slice(0, 8)}</Td>
          </tr>
        ))}
      </Table>

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm">
          <p className="text-muted">
            Page {page} of {pages} · {total.toLocaleString("en-US")} events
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
