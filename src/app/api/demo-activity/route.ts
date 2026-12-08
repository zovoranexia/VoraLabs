import { NextResponse } from "next/server";
import { z } from "zod";
import { limitOr429 } from "@/lib/api";
import { DEMO_EVENTS } from "@/lib/demo-activity";
import { recordDemoActivity } from "@/lib/demo-activity-server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const bodySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,120}$/),
  event: z.enum(DEMO_EVENTS),
  detail: z.string().max(80).optional(),
  locale: z.string().max(8).optional(),
  referrer: z.string().max(500).optional(),
});

/**
 * POST JSON { slug, event, detail?, locale?, referrer? } — one event from the Live Preview viewer (see src/lib/demo-activity.ts).
 * Always answers 204 for a well-formed call, whether or not anything was stored, so the viewer never shows an error for tracking.
 */
export async function POST(request: Request) {
  const limited = limitOr429(request, "demo-activity", 60, 60 * 1000);
  if (limited) return limited;

  // Same-origin only: the viewer posts from our own page.
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host")) return new NextResponse(null, { status: 403 });
    } catch {
      return new NextResponse(null, { status: 403 });
    }
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 2000) return new NextResponse(null, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return new NextResponse(null, { status: 400 });

  try {
    // Only real, published demos: stops anyone filling the table with made-up slugs.
    const project = await prisma.project.findFirst({ where: { slug: parsed.data.slug, status: "PUBLISHED" }, select: { id: true } });
    if (project) await recordDemoActivity(request, parsed.data);
  } catch (error) {
    console.error("demo-activity: could not store event", error);
  }
  return new NextResponse(null, { status: 204 });
}
