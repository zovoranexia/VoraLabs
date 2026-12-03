import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Accepted payment methods for the footer. Simplified marks drawn in the Vora Labs palette
 * (electric blue + CTA orange, theme-aware) rather than the issuers' own artwork.
 */
const METHODS: { name: string; mark: ReactNode }[] = [
  {
    name: "Visa",
    mark: <span className="text-[1.05rem] font-black italic tracking-tight text-brand">VISA</span>,
  },
  {
    name: "Mastercard",
    mark: (
      <svg viewBox="0 0 38 24" className="h-6 w-auto" aria-hidden>
        <circle cx="14" cy="12" r="9" fill="var(--brand)" />
        <circle cx="24" cy="12" r="9" fill="var(--cta)" fillOpacity="0.9" />
        <path d="M19 4.6a9 9 0 0 1 0 14.8 9 9 0 0 1 0-14.8Z" fill="var(--foreground)" fillOpacity="0.55" />
      </svg>
    ),
  },
  {
    name: "American Express",
    mark: <span className="rounded bg-brand px-1.5 py-0.5 text-[0.7rem] font-black tracking-wider text-white">AMEX</span>,
  },
  {
    name: "UnionPay",
    mark: (
      <span className="text-[0.85rem] font-extrabold tracking-tight">
        <span className="text-cta">Union</span>
        <span className="text-brand">Pay</span>
      </span>
    ),
  },
];

export async function PaymentMethods({ className }: { className?: string }) {
  const t = await getTranslations("footer");

  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-3 sm:justify-end", className)}>
      <p className="text-sm font-semibold text-foreground">{t("weAccept")}</p>
      <ul className="flex flex-wrap items-center gap-2">
        {METHODS.map((m) => (
          <li
            key={m.name}
            title={m.name}
            aria-label={m.name}
            className="flex h-9 w-16 items-center justify-center rounded-lg border border-border bg-card shadow-sm"
          >
            {m.mark}
          </li>
        ))}
      </ul>
    </div>
  );
}
