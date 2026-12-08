import type { Prisma } from "@prisma/client";
import { DEMO_EVENTS } from "@/lib/demo-activity";

export interface DemoActivityFilterParams {
  project?: string;
  days?: string;
  event?: string;
  /** "1" includes crawlers and link-preview bots, which are hidden by default. */
  bots?: string;
  page?: string;
}

export const PERIODS = [
  { days: 1, label: "24 hours" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
] as const;

export const DEFAULT_PERIOD_DAYS = 30;

export function periodDays(params: DemoActivityFilterParams): number {
  const n = Number(params.days);
  return PERIODS.some((p) => p.days === n) ? n : DEFAULT_PERIOD_DAYS;
}

/** Shared by the activity page and its CSV export so both always show the same rows. */
export function demoActivityWhere(params: DemoActivityFilterParams, now: Date = new Date()): Prisma.DemoVisitWhereInput {
  const where: Prisma.DemoVisitWhereInput = { createdAt: { gte: new Date(now.getTime() - periodDays(params) * 24 * 60 * 60 * 1000) } };
  if (params.project && /^[a-z0-9-]{1,120}$/.test(params.project)) where.projectSlug = params.project;
  if (params.event && (DEMO_EVENTS as readonly string[]).includes(params.event)) where.event = params.event;
  if (params.bots !== "1") where.isBot = false;
  return where;
}
