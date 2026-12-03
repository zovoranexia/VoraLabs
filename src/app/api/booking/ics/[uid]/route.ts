import { NextResponse } from "next/server";
import { CONTACT, SITE_NAME, SITE_URL } from "@/config/site";
import { buildIcs } from "@/lib/ics";
import { prisma } from "@/lib/prisma";
import { formatDili } from "@/lib/time";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PLATFORM_LABEL = { GOOGLE_MEET: "Google Meet", ZOOM: "Zoom", WHATSAPP_CALL: "WhatsApp Call" } as const;

/** GET /api/booking/ics/<icsUid> → downloadable calendar invite. The UUID is the (unguessable) capability. */
export async function GET(_request: Request, { params }: { params: Promise<{ uid: string }> }) {
  const { uid } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(uid)) return new NextResponse("Not found", { status: 404 });

  const booking = await prisma.booking.findUnique({ where: { icsUid: uid } });
  if (!booking) return new NextResponse("Not found", { status: 404 });

  const platform = PLATFORM_LABEL[booking.platform];
  const ics = buildIcs({
    uid: booking.icsUid,
    start: booking.startsAt,
    end: booking.endsAt,
    cancelled: booking.status === "CANCELLED",
    summary: `${SITE_NAME} consultation`,
    description: [
      `Free consultation with ${SITE_NAME} via ${platform}.`,
      `Time: ${formatDili(booking.startsAt, "en")} (Dili, UTC+9).`,
      booking.topic ? `Topic: ${booking.topic}` : "",
      booking.meetingLink ? `Link: ${booking.meetingLink}` : "Our team will send the meeting details before the call.",
      SITE_URL,
    ]
      .filter(Boolean)
      .join("\n"),
    location: booking.meetingLink ?? platform,
    organizerEmail: CONTACT.email || undefined,
    attendeeName: booking.name,
    attendeeEmail: booking.email,
  });

  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="voradev-consultation.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
