"use client";

import { ChevronDown, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import type { FaqData } from "@/lib/data";

const GROUP_ORDER = ["pricing", "ownership", "payments", "revisions", "support"] as const;

/** Searchable, grouped FAQ accordion built on native <details> (works without JS, fully keyboard accessible). */
export function FaqList({ faqs }: { faqs: FaqData[] }) {
  const t = useTranslations("faq");
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = faqs.filter((f) => tokens.every((tok) => `${f.question} ${f.answer}`.toLowerCase().includes(tok)));
    const known = GROUP_ORDER.map((g) => ({ key: g as string, items: matches.filter((f) => f.group === g) }));
    // Any custom group created in the CMS still shows up (labelled with its raw key).
    const extra = [...new Set(matches.map((m) => m.group))].filter((g) => !(GROUP_ORDER as readonly string[]).includes(g)).map((g) => ({ key: g, items: matches.filter((f) => f.group === g) }));
    return [...known, ...extra].filter((g) => g.items.length > 0);
  }, [faqs, query]);

  const label = (key: string) => ((GROUP_ORDER as readonly string[]).includes(key) ? t(`groups.${key as (typeof GROUP_ORDER)[number]}`) : key);

  return (
    <div>
      <label className="relative block">
        <span className="sr-only">{t("searchLabel")}</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="h-14 w-full rounded-2xl border border-border bg-card pl-12 pr-4 text-base outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
      </label>

      <div className="mt-10 space-y-10" aria-live="polite">
        {groups.length === 0 && <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">{t("noResults")}</p>}
        {groups.map((g) => (
          <section key={g.key} aria-labelledby={`faq-${g.key}`}>
            <h2 id={`faq-${g.key}`} className="mb-4 text-sm font-bold uppercase tracking-widest text-brand">
              {label(g.key)}
            </h2>
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {g.items.map((f) => (
                <details key={f.id} className="group" open={query.length > 0 || undefined}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-left font-bold marker:hidden hover:bg-surface [&::-webkit-details-marker]:hidden">
                    <span>{f.question}</span>
                    <ChevronDown className="size-5 shrink-0 text-muted transition group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="px-6 pb-6 leading-relaxed text-muted">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
