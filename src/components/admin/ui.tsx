import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export const btn = {
  primary: "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white transition hover:bg-brand-strong",
  neutral: "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition hover:border-brand hover:text-brand",
  danger: "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-red-300 bg-card px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50",
};

export function LinkButton({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: keyof typeof btn }) {
  return (
    <Link href={href} className={btn[variant]}>
      {children}
    </Link>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-border bg-card", className)}>{children}</div>;
}

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border bg-surface text-xs uppercase tracking-wider text-muted">
            <tr>
              {head.map((h) => (
                <th key={h} className="whitespace-nowrap px-4 py-3 font-bold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">{children}</tbody>
        </table>
      </div>
      {empty}
    </Card>
  );
}

export const Td = ({ children, className }: { children?: ReactNode; className?: string }) => <td className={cn("px-4 py-3 align-middle", className)}>{children}</td>;

export const EmptyState = ({ children }: { children: ReactNode }) => <p className="px-4 py-12 text-center text-sm text-muted">{children}</p>;

const TONES = {
  gray: "bg-slate-100 text-slate-700",
  blue: "bg-sky-100 text-sky-700",
  green: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-700",
  violet: "bg-violet-100 text-violet-700",
  orange: "bg-orange-100 text-orange-700",
} as const;

export function Badge({ tone = "gray", children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold", TONES[tone])}>{children}</span>;
}

export const LEAD_STATUS_TONE = { NEW: "blue", CONTACTED: "violet", PROPOSAL_SENT: "amber", NEGOTIATION: "orange", WON: "green", LOST: "red" } as const;
export const LEAD_STATUS_LABEL = { NEW: "New", CONTACTED: "Contacted", PROPOSAL_SENT: "Proposal sent", NEGOTIATION: "Negotiation", WON: "Won", LOST: "Lost" } as const;
export const LEAD_SOURCE_LABEL = { QUOTE: "Quote request", ESTIMATOR: "Estimator", BOOKING: "Consultation", CHAT: "Live chat" } as const;
export const PLATFORM_LABEL = { GOOGLE_MEET: "Google Meet", ZOOM: "Zoom", WHATSAPP_CALL: "WhatsApp call" } as const;
export const SERVICE_LABEL = { LANDING_PAGE: "Landing Page", COMPANY_PROFILE: "Company Profile", ECOMMERCE: "E-Commerce", CUSTOM_WEB_APP: "Custom Web App" } as const;

export function StatusBadge({ published }: { published: boolean }) {
  return <Badge tone={published ? "green" : "gray"}>{published ? "Published" : "Draft"}</Badge>;
}
