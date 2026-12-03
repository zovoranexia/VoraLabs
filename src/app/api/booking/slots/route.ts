import { NextResponse } from "next/server";
import { APP_TIMEZONE, BOOKING } from "@/config/site";
import { badRequest, limitOr429, serverError } from "@/lib/api";
import { bookableRange, getSlotsForDay } from "@/lib/booking";
import { dateKeySchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/booking/slots?date=YYYY-MM-DD → slots for that Dili calendar day (start instants in UTC). */
export async function GET(request: Request) {
  const limited = limitOr429(request, "slots", 120, 60 * 1000);
  if (limited) return limited;

  const date = new URL(request.url).searchParams.get("date") ?? "";
  if (!dateKeySchema.safeParse(date).success) return badRequest({ date: "date" });

  try {
    const slots = await getSlotsForDay(date);
    return NextResponse.json(
      { ok: true, date, timezone: APP_TIMEZONE, slotMinutes: BOOKING.slotMinutes, range: bookableRange(), slots },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[api/booking/slots] failed:", error);
    return serverError();
  }
}
