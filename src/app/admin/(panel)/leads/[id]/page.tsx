import { ArrowLeft, Download, ExternalLink, Mail, MessageCircle, Phone, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { NoteForm } from "@/components/admin/note-form";
import { StatusSelect } from "@/components/admin/status-select";
import { Badge, Card, LEAD_SOURCE_LABEL, PLATFORM_LABEL, SERVICE_LABEL } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { formatUsd, formatUsdRange } from "@/lib/currency";
import { prisma } from "@/lib/prisma";
import { ADDON_CONFIG, type EstimateResult } from "@/lib/pricing";
import { formatDili, formatDiliDate } from "@/lib/time";
import { addLeadNote, deleteLead, updateLeadStatus } from "../actions";

export const metadata = { title: "Lead" };

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
      bookings: { orderBy: { startsAt: "desc" } },
      chats: { select: { id: true, lastMessageAt: true, _count: { select: { messages: true } } } },
    },
  });
  if (!lead) notFound();

  const meta = lead.estimate as { estimate?: EstimateResult; projectSlug?: string } | null;
  const est = meta?.estimate;
  const waDigits = (lead.phone ?? "").replace(/[^\d]/g, "");

  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin/leads" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand">
        <ArrowLeft className="size-4" aria-hidden /> All leads
      </Link>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{lead.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {lead.company ? `${lead.company} · ` : ""}Received {formatDili(lead.createdAt)} · <Badge tone="gray">{LEAD_SOURCE_LABEL[lead.source]}</Badge>
          </p>
        </div>
        <StatusSelect leadId={lead.id} value={lead.status} action={updateLeadStatus} className="h-11 text-sm" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h2 className="font-extrabold">Request</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
              <Item label="Service">{lead.serviceType ? SERVICE_LABEL[lead.serviceType] : "—"}</Item>
              <Item label="Target budget">{lead.budgetUsd ? formatUsd(lead.budgetUsd) : "—"}</Item>
              <Item label="Target launch">{lead.targetLaunch ? formatDiliDate(lead.targetLaunch) : "—"}</Item>
              <Item label="Language">{lead.locale.toUpperCase()}</Item>
            </dl>
            {lead.referenceUrls.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Design references</p>
                <ul className="mt-1.5 space-y-1 text-sm">
                  {lead.referenceUrls.map((u) => (
                    <li key={u}>
                      <a href={u} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 break-all text-brand hover:underline">
                        {u} <ExternalLink className="size-3 shrink-0" aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {lead.brief && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">{lead.source === "CHAT" ? "First message" : lead.source === "BOOKING" ? "Topic" : "Project brief"}</p>
                <p className="mt-1.5 whitespace-pre-wrap rounded-xl bg-surface p-4 text-sm leading-relaxed">{lead.brief}</p>
              </div>
            )}
            {lead.attachmentKey && (
              <a href={`/api/files/${lead.attachmentKey}`} className="mt-5 inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:border-brand hover:text-brand">
                <Download className="size-4" aria-hidden />
                {lead.attachmentName ?? "Attachment"}
                {lead.attachmentSize ? <span className="text-xs text-muted">({(lead.attachmentSize / 1024 / 1024).toFixed(2)} MB)</span> : null}
              </a>
            )}
          </Card>

          {est && (
            <Card className="p-6">
              <h2 className="font-extrabold">Estimator snapshot</h2>
              <p className="mt-1 text-sm text-muted">Recomputed on the server when the request was submitted.</p>
              <p className="mt-4 text-2xl font-extrabold">{formatUsdRange(est.minUsd, est.maxUsd)}</p>
              <p className="text-sm text-muted">
                {est.minDays}–{est.maxDays} days · {SERVICE_LABEL[est.input.type]} · {est.input.pages} pages · {est.input.priority === "EXPRESS" ? "Express" : "Standard"}
              </p>
              <ul className="mt-4 space-y-1.5 text-sm">
                <li className="flex justify-between"><span>Base package</span><strong>{formatUsd(est.baseUsd)}</strong></li>
                {est.extraPages > 0 && <li className="flex justify-between"><span>{est.extraPages} extra pages</span><strong>+{formatUsd(est.extraPagesUsd)}</strong></li>}
                {est.addons.map((a) => (
                  <li key={a.key} className="flex justify-between">
                    <span className="capitalize">{a.key} add-on</span>
                    <strong>{a.included ? "included" : `+${formatUsd(a.usd || ADDON_CONFIG[a.key].usd)}`}</strong>
                  </li>
                ))}
                {est.expressUsd > 0 && <li className="flex justify-between"><span>Express surcharge</span><strong>+{formatUsd(est.expressUsd)}</strong></li>}
              </ul>
            </Card>
          )}

          {meta?.projectSlug && (
            <p className="text-sm">
              Reference project:{" "}
              <Link href={`/admin/projects`} className="font-semibold text-brand hover:underline">
                {meta.projectSlug}
              </Link>
            </p>
          )}

          <Card className="p-6">
            <h2 className="font-extrabold">Internal notes</h2>
            <div className="mt-4">
              <NoteForm action={addLeadNote.bind(null, lead.id)} />
            </div>
            {lead.notes.length > 0 && (
              <ul className="mt-6 divide-y divide-border">
                {lead.notes.map((n) => (
                  <li key={n.id} className="py-4">
                    <p className="whitespace-pre-wrap text-sm">{n.body}</p>
                    <p className="mt-1.5 text-xs text-muted">
                      {n.author?.name ?? "Deleted user"} · {formatDili(n.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="font-extrabold">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-muted" aria-hidden />
                <a href={`mailto:${lead.email}`} className="break-all font-semibold text-brand hover:underline">
                  {lead.email}
                </a>
              </li>
              {lead.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="size-4 text-muted" aria-hidden />
                  <a href={`tel:${lead.phone}`} className="font-semibold hover:text-brand">
                    {lead.phone}
                  </a>
                  {waDigits.length >= 8 && (
                    <a href={`https://wa.me/${waDigits}`} target="_blank" rel="noopener noreferrer" aria-label="Open WhatsApp chat" className="ml-auto inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-700">
                      <MessageCircle className="size-3.5" aria-hidden /> WhatsApp
                    </a>
                  )}
                </li>
              )}
            </ul>
            <dl className="mt-5 space-y-2 border-t border-border pt-4 text-xs text-muted">
              {lead.visitorTimezone && <div>Visitor timezone: <strong className="text-foreground">{lead.visitorTimezone}</strong></div>}
              {lead.pageUrl && <div className="break-all">From page: {lead.pageUrl}</div>}
            </dl>
          </Card>

          {lead.bookings.length > 0 && (
            <Card className="p-6">
              <h2 className="font-extrabold">Consultations</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {lead.bookings.map((b) => (
                  <li key={b.id}>
                    <p className="font-bold">{formatDili(b.startsAt)}</p>
                    <p className="text-muted">
                      {PLATFORM_LABEL[b.platform]} · {b.status.toLowerCase()}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {lead.chats.length > 0 && (
            <Card className="p-6">
              <h2 className="font-extrabold">Live chat</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {lead.chats.map((c) => (
                  <li key={c.id}>
                    <Link href={`/admin/chat?thread=${c.id}`} className="font-semibold text-brand hover:underline">
                      {c._count.messages} messages · last {formatDili(c.lastMessageAt)}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {user.role === "ADMIN" && (
            <form action={deleteLead.bind(null, lead.id)}>
              <ConfirmButton message="Permanently delete this lead and its notes? This cannot be undone." className="w-full">
                <Trash2 className="size-4" aria-hidden /> Delete lead
              </ConfirmButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-bold uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-0.5 font-semibold">{children}</dd>
    </div>
  );
}
