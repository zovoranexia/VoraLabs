"use client";

import type { LeadStatus } from "@prisma/client";
import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";

const STATUSES: { value: LeadStatus; label: string }[] = [
  { value: "NEW", label: "New" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "PROPOSAL_SENT", label: "Proposal sent" },
  { value: "NEGOTIATION", label: "Negotiation" },
  { value: "WON", label: "Won" },
  { value: "LOST", label: "Lost" },
];

const TONE: Record<LeadStatus, string> = {
  NEW: "border-sky-300 bg-sky-50 text-sky-800",
  CONTACTED: "border-violet-300 bg-violet-50 text-violet-800",
  PROPOSAL_SENT: "border-amber-300 bg-amber-50 text-amber-900",
  NEGOTIATION: "border-orange-300 bg-orange-50 text-orange-800",
  WON: "border-emerald-300 bg-emerald-50 text-emerald-800",
  LOST: "border-red-300 bg-red-50 text-red-800",
};

/** Inline pipeline status control: saves on change through the provided server action. */
export function StatusSelect({ leadId, value, action, className }: { leadId: string; value: LeadStatus; action: (id: string, status: LeadStatus) => Promise<void>; className?: string }) {
  const [current, setCurrent] = useState(value);
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);

  return (
    <span className="inline-flex items-center gap-2">
      <select
        aria-label="Lead status"
        value={current}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as LeadStatus;
          const prev = current;
          setCurrent(next);
          setError(false);
          start(async () => {
            try {
              await action(leadId, next);
            } catch {
              setCurrent(prev);
              setError(true);
            }
          });
        }}
        className={cn("h-9 rounded-lg border px-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-brand/30", TONE[current], className)}
      >
        {STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      {pending && <Loader2 className="size-4 animate-spin text-muted" aria-label="Saving" />}
      {error && <span className="text-xs font-semibold text-red-600">Failed</span>}
    </span>
  );
}
