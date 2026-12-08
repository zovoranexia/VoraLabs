"use client";

import { Check, Copy, KeyRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { DemoLogin } from "@/lib/content-types";
import { cn } from "@/lib/utils";

/** One credential value with a copy button. */
function CopyValue({ label, value, onCopy }: { label: string; value: string; onCopy?: () => void }) {
  const t = useTranslations("demoLogin");
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      onCopy?.();
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable (insecure context / denied): the value stays selectable */
    }
  }

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        <code className="min-w-0 flex-1 select-all break-all rounded-lg bg-surface-strong px-2.5 py-1.5 text-[13px] font-semibold text-foreground">{value}</code>
        <button
          type="button"
          onClick={copy}
          aria-label={`${t("copy")}: ${label}`}
          title={copied ? t("copied") : t("copy")}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted transition hover:border-brand hover:text-brand"
        >
          {copied ? <Check className="size-4 text-emerald-500" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        </button>
      </div>
    </div>
  );
}

/** List of public demo accounts (e.g. Admin / Barista) with copy buttons. `onCopy` gets a short "which login, which field" label. */
export function DemoLoginList({ logins, className, onCopy }: { logins: DemoLogin[]; className?: string; onCopy?: (what: string) => void }) {
  const t = useTranslations("demoLogin");
  return (
    <ul className={cn("space-y-4", className)}>
      {logins.map((l, i) => (
        <li key={`${l.username}-${i}`} className="rounded-2xl border border-border bg-card p-3.5">
          {l.label && <p className="mb-2.5 text-sm font-extrabold">{l.label}</p>}
          <div className="space-y-2.5">
            <CopyValue label={t("username")} value={l.username} onCopy={() => onCopy?.(`${l.label || l.username} · username`)} />
            <CopyValue label={t("password")} value={l.password} onCopy={() => onCopy?.(`${l.label || l.username} · password`)} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Sidebar card on the case-study page. */
export function DemoLoginCard({ logins }: { logins: DemoLogin[] }) {
  const t = useTranslations("demoLogin");
  if (logins.length === 0) return null;
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      <h2 className="flex items-center gap-2 border-b border-border bg-surface px-6 py-4 text-sm font-bold">
        <KeyRound className="size-4 text-brand" aria-hidden /> {t("title")}
      </h2>
      <div className="p-5">
        <p className="mb-4 text-sm text-muted">{t("hint")}</p>
        <DemoLoginList logins={logins} />
      </div>
    </div>
  );
}
