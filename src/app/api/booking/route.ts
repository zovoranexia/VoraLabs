import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { BOOKING, CONTACT } from "@/config/site";
import { badRequest, captchaRejected, clientIp, fieldErrors, limitOr429, publicReference, serverError } from "@/lib/api";
import { isSlotInGrid } from "@/lib/booking";
import { prisma } from "@/lib/prisma";
import { slotKeyFor } from "@/lib/time";
import { verifyTurnstile } from "@/lib/turnstile";
import { bookingSchema } from "@/lib/validation";

export const runtime = "nodejs";

/** POST JSON — create a consultation booking. The UNIQUE slotKey makes double-booking impossible. */
export async function POST(request: Request) {
  const limited = limitOr429(request, "booking", 6, 60 * 60 * 1000);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest({ _: "required" });
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    // Honeypot hit → silent success so bots learn nothing.
    if (typeof (body as { website?: unknown })?.website === "string" && (body as { website: string }).website !== "") {
      return NextResponse.json({ ok: true, id: "none", icsUid: "none" });
    }
    return badRequest(fieldErrors(parsed.error));
  }
  const v = parsed.data;

  const start = new Date(v.slot);
  if (Number.isNaN(start.getTime()) || !isSlotInGrid(start)) return badRequest({ slot: "slot" });

  // Cloudflare Turnstile — after validation (a bad slot must not burn the one-time token), before touching the database.
  const captcha = await verifyTurnstile((body as { turnstileToken?: unknown }).turnstileToken, clientIp(request));
  if (!captcha.ok) return captchaRejected(captcha.reason);
  const end = new Date(start.getTime() + BOOKING.slotMinutes * 60 * 1000);

  const meetingLink = v.platform === "WHATSAPP_CALL" && CONTACT.whatsappNumber ? `https://wa.me/${CONTACT.whatsappNumber}` : null;

  try {
    const booking = await prisma.$transaction(async (tx) => {
      const lead = await tx.lead.create({
        data: {
          source: "BOOKING",
          name: v.name,
          email: v.email.toLowerCase(),
          phone: v.phone || null,
          company: v.company || null,
          brief: v.topic || null,
          locale: v.locale,
          visitorTimezone: v.visitorTimezone || null,
          userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
        },
        select: { id: true },
      });
      return tx.booking.create({
        data: {
          platform: v.platform,
          startsAt: start,
          endsAt: end,
          slotKey: slotKeyFor(start),
          name: v.name,
          email: v.email.toLowerCase(),
          phone: v.phone || null,
          company: v.company || null,
          topic: v.topic || null,
          meetingLink,
          locale: v.locale,
          visitorTimezone: v.visitorTimezone || null,
          leadId: lead.id,
        },
        select: { id: true, icsUid: true, startsAt: true, endsAt: true, meetingLink: true },
      });
    });

    return NextResponse.json({
      ok: true,
      id: booking.id,
      reference: publicReference(booking.id),
      icsUid: booking.icsUid,
      startsAt: booking.startsAt.toISOString(),
      endsAt: booking.endsAt.toISOString(),
      meetingLink: booking.meetingLink,
    });
  } catch (error) {
    // Unique violation on slotKey → somebody else took the slot a moment ago.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ ok: false, error: "slot_taken" }, { status: 409 });
    }
    console.error("[api/booking] failed:", error);
    return serverError();
  }
}
