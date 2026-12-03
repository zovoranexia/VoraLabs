import { CheckCheck, X } from "lucide-react";
import type { BookingStatus } from "@prisma/client";
import Link from "next/link";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { SubmitButton } from "@/components/admin/admin-form";
import { Badge, EmptyState, PLATFORM_LABEL, PageHeader, Table, Td } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";
import { formatDili, formatDiliTime } from "@/lib/time";
import { cancelBooking, completeBooking } from "./actions";

export const metadata = { title: "Consultations" };

const TONE: Record<BookingStatus, "green" | "gray" | "red"> = { CONFIRMED: "green", COMPLETED: "gray", CANCELLED: "red" };

export default async function BookingsPage() {
  await requireUser();
  const now = new Date();
  const [upcoming, past] = await Promise.all([
    prisma.booking.findMany({ where: { status: "CONFIRMED", startsAt: { gte: now } }, orderBy: { startsAt: "asc" } }),
    prisma.booking.findMany({ where: { OR: [{ startsAt: { lt: now } }, { status: { not: "CONFIRMED" } }] }, orderBy: { startsAt: "desc" }, take: 40 }),
  ]);

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Consultations" description="Free 45-minute calls booked from the website. All times are Dili time (TLT, UTC+9)." />

      <h2 className="mb-3 text-lg font-extrabold">Upcoming ({upcoming.length})</h2>
      <Table head={["When", "Contact", "Platform", "Topic", ""]} empty={upcoming.length === 0 ? <EmptyState>No upcoming consultations.</EmptyState> : undefined}>
        {upcoming.map((b) => (
          <tr key={b.id}>
            <Td className="whitespace-nowrap font-bold">
              {formatDili(b.startsAt)}
              <span className="block text-xs font-normal text-muted">until {formatDiliTime(b.endsAt)}</span>
            </Td>
            <Td>
              {b.leadId ? (
                <Link href={`/admin/leads/${b.leadId}`} className="font-bold hover:text-brand">
                  {b.name}
                </Link>
              ) : (
                <span className="font-bold">{b.name}</span>
              )}
              <p className="text-xs text-muted">{b.email}{b.phone ? ` · ${b.phone}` : ""}</p>
            </Td>
            <Td>{PLATFORM_LABEL[b.platform]}</Td>
            <Td className="max-w-xs truncate text-xs text-muted">{b.topic ?? "—"}</Td>
            <Td>
              <div className="flex justify-end gap-2">
                <form action={completeBooking.bind(null, b.id)}>
                  <SubmitButton variant="neutral" className="h-9 px-3">
                    <CheckCheck className="size-4" aria-hidden /> Done
                  </SubmitButton>
                </form>
                <form action={cancelBooking.bind(null, b.id)}>
                  <ConfirmButton message="Cancel this consultation and free the time slot?" className="h-9 px-3">
                    <X className="size-4" aria-hidden /> Cancel
                  </ConfirmButton>
                </form>
              </div>
            </Td>
          </tr>
        ))}
      </Table>

      <h2 className="mb-3 mt-10 text-lg font-extrabold">Past & cancelled</h2>
      <Table head={["When", "Contact", "Platform", "Status"]} empty={past.length === 0 ? <EmptyState>Nothing here yet.</EmptyState> : undefined}>
        {past.map((b) => (
          <tr key={b.id} className="text-muted">
            <Td className="whitespace-nowrap">{formatDili(b.startsAt)}</Td>
            <Td>
              {b.name} <span className="text-xs">· {b.email}</span>
            </Td>
            <Td>{PLATFORM_LABEL[b.platform]}</Td>
            <Td>
              <Badge tone={b.status === "CONFIRMED" ? "amber" : TONE[b.status]}>{b.status === "CONFIRMED" ? "Held (not marked done)" : b.status.charAt(0) + b.status.slice(1).toLowerCase()}</Badge>
            </Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
