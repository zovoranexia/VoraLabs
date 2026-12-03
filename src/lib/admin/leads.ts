import type { LeadSource, LeadStatus, Prisma } from "@prisma/client";

export const LEAD_STATUSES: LeadStatus[] = ["NEW", "CONTACTED", "PROPOSAL_SENT", "NEGOTIATION", "WON", "LOST"];
export const LEAD_SOURCES: LeadSource[] = ["QUOTE", "ESTIMATOR", "BOOKING", "CHAT"];

export interface LeadFilterParams {
  status?: string;
  source?: string;
  q?: string;
  page?: string;
}

/** Shared by the leads table and the CSV export so both always show the same rows. */
export function leadWhere({ status, source, q }: LeadFilterParams): Prisma.LeadWhereInput {
  const where: Prisma.LeadWhereInput = {};
  if (status && (LEAD_STATUSES as string[]).includes(status)) where.status = status as LeadStatus;
  if (source && (LEAD_SOURCES as string[]).includes(source)) where.source = source as LeadSource;
  const term = q?.trim();
  if (term) {
    where.OR = [
      { name: { contains: term, mode: "insensitive" } },
      { email: { contains: term, mode: "insensitive" } },
      { company: { contains: term, mode: "insensitive" } },
      { phone: { contains: term } },
      { brief: { contains: term, mode: "insensitive" } },
    ];
  }
  return where;
}
