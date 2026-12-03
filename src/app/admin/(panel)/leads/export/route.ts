import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin/guard";
import { LEAD_SOURCES, LEAD_STATUSES, leadWhere } from "@/lib/admin/leads";
import { prisma } from "@/lib/prisma";
import { diliDateTimeForCsv } from "@/lib/time";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Neutralise spreadsheet formula injection (=, +, -, @, tab, CR) and quote per RFC 4180. */
function cell(value: unknown): string {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** GET /admin/leads/export?status=&source=&q= → CSV of the filtered leads. Administrators only (contains PII). */
export async function GET(request: Request) {
  const user = await getAdminUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  if (user.role !== "ADMIN") return new NextResponse("Forbidden", { status: 403 });

  const sp = new URL(request.url).searchParams;
  const params = { status: sp.get("status") ?? undefined, source: sp.get("source") ?? undefined, q: sp.get("q") ?? undefined };
  if (params.status && !(LEAD_STATUSES as string[]).includes(params.status)) params.status = undefined;
  if (params.source && !(LEAD_SOURCES as string[]).includes(params.source)) params.source = undefined;

  const leads = await prisma.lead.findMany({ where: leadWhere(params), orderBy: { createdAt: "desc" }, take: 10_000 });

  const header = ["ID", "Received (Dili time)", "Source", "Status", "Name", "Email", "Phone", "Company", "Service", "Budget USD", "Target launch", "Reference URLs", "Brief", "Estimate USD (min)", "Estimate USD (max)", "Estimate days", "Language", "Visitor timezone", "Page"];
  const rows = leads.map((l) => {
    const est = (l.estimate as { estimate?: { minUsd?: number; maxUsd?: number; minDays?: number; maxDays?: number } } | null)?.estimate;
    return [
      l.id,
      diliDateTimeForCsv(l.createdAt),
      l.source,
      l.status,
      l.name,
      l.email,
      l.phone,
      l.company,
      l.serviceType,
      l.budgetUsd,
      l.targetLaunch ? diliDateTimeForCsv(l.targetLaunch).slice(0, 10) : "",
      l.referenceUrls.join(" "),
      l.brief,
      est?.minUsd,
      est?.maxUsd,
      est?.minDays !== undefined ? `${est.minDays}-${est.maxDays}` : "",
      l.locale,
      l.visitorTimezone,
      l.pageUrl,
    ];
  });

  // BOM so Excel opens UTF-8 (Tetun/Portuguese accents, CJK) correctly.
  const csv = "﻿" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
  const stamp = diliDateTimeForCsv(new Date()).slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="voradev-leads-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
