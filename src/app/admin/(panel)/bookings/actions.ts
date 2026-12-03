"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";

const idSchema = z.string().min(5).max(40);

/** Cancelling NULLs slotKey, which instantly frees the slot for new bookings (see schema comment on Booking.slotKey). */
export async function cancelBooking(bookingId: string): Promise<void> {
  await requireUser();
  await prisma.booking.update({ where: { id: idSchema.parse(bookingId) }, data: { status: "CANCELLED", slotKey: null } });
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}

export async function completeBooking(bookingId: string): Promise<void> {
  await requireUser();
  await prisma.booking.update({ where: { id: idSchema.parse(bookingId) }, data: { status: "COMPLETED" } });
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}
