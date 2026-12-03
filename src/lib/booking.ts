import "server-only";
import { prisma } from "@/lib/prisma";
import { businessSlotsForDay, slotKeyFor } from "@/lib/time";
import { isSlotInGrid } from "@/lib/booking-rules";
export { bookableRange, isSlotInGrid } from "@/lib/booking-rules";
import { bookableRange } from "@/lib/booking-rules";

export interface SlotInfo {
  start: string;
  available: boolean;
}

/** All slots for a Dili day with availability (past / too-soon / already booked slots are unavailable). */
export async function getSlotsForDay(dateKey: string, now: Date = new Date()): Promise<SlotInfo[]> {
  const { first, last } = bookableRange(now);
  if (dateKey < first || dateKey > last) return [];

  const slots = businessSlotsForDay(dateKey);
  if (slots.length === 0) return [];

  const taken = await prisma.booking.findMany({
    where: { slotKey: { in: slots.map(slotKeyFor) } },
    select: { slotKey: true },
  });
  const takenKeys = new Set(taken.map((t) => t.slotKey));

  return slots.map((s) => ({ start: s.toISOString(), available: isSlotInGrid(s, now) && !takenKeys.has(slotKeyFor(s)) }));
}
