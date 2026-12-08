import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin/guard";
import { demoActivityWhere } from "@/lib/admin/demo-activity";
import { DEMO_EVENT_LABEL, type DemoEvent } from "@/lib/demo-activity";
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

/** GET /admin/demo-activity/export?project=&days=&event=&bots= → CSV of the filtered viewer events. Administrators only (contains IP addresses). */
export async function GET(request: Request) {
  const user = await getAdminUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  if (user.role !== "ADMIN") return new NextResponse("Forbidden", { status: 403 });

  const sp = new URL(request.url).searchParams;
  const where = demoActivityWhere({ project: sp.get("project") ?? undefined, days: sp.get("days") ?? undefined, event: sp.get("event") ?? undefined, bots: sp.get("bots") ?? undefined });
  const rows = await prisma.demoVisit.findMany({ where, orderBy: { createdAt: "desc" }, take: 20_000 });

  const header = ["Time (Dili)", "Demo", "Event", "Detail", "IP", "Country", "Device", "Browser", "OS", "Bot", "Came from", "Language", "Visitor ID (daily)"];
  const lines = rows.map((r) => [
    diliDateTimeForCsv(r.createdAt),
    r.projectSlug,
    DEMO_EVENT_LABEL[r.event as DemoEvent] ?? r.event,
    r.detail,
    r.ip,
    r.country,
    r.device,
    r.browser,
    r.os,
    r.isBot ? "yes" : "no",
    r.referrer,
    r.locale,
    r.visitorHash,
  ]);

  // BOM so Excel opens UTF-8 correctly.
  const csv = "﻿" + [header, ...lines].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
  const stamp = diliDateTimeForCsv(new Date()).slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="voralabs-demo-activity-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
