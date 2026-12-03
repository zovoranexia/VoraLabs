"use client";

import { ArrowRight, Check, Clock, Zap } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { formatUsd, formatUsdRange } from "@/lib/currency";
import {
  ADDON_CONFIG,
  ADDON_KEYS,
  PAGES_MAX,
  PAGES_MIN,
  TYPE_CONFIG,
  WEBSITE_TYPES,
  calculateEstimate,
  estimateToSearchParams,
  type AddonKey,
  type EstimateInput,
  type PriorityKey,
  type WebsiteTypeKey,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";

/** Interactive USD cost estimator. Pure calculation lives in lib/pricing.ts (shared with the server). */
export function Estimator({ initial }: { initial: EstimateInput }) {
  const t = useTranslations("estimator");
  const tc = useTranslations("common");

  const [type, setType] = useState<WebsiteTypeKey>(initial.type);
  const [pages, setPages] = useState(initial.pages);
  const [addons, setAddons] = useState<AddonKey[]>(initial.addons);
  const [priority, setPriority] = useState<PriorityKey>(initial.priority);

  const input: EstimateInput = { type, pages, addons, priority };
  const result = useMemo(() => calculateEstimate({ type, pages, addons, priority }), [type, pages, addons, priority]);
  const cfg = TYPE_CONFIG[type];

  const toggleAddon = (key: AddonKey) => setAddons((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  const pagesLabel = pages >= PAGES_MAX ? t("pagesMax", { count: PAGES_MAX }) : t("pagesValue", { count: pages });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
      <div className="min-w-0 space-y-10">
        {/* 1 — type */}
        <fieldset>
          <legend className="text-lg font-extrabold">1. {t("step.type")}</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {WEBSITE_TYPES.map((key) => {
              const selected = type === key;
              return (
                <label
                  key={key}
                  className={cn(
                    "relative cursor-pointer rounded-2xl border p-5 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                    selected ? "border-brand bg-brand/5 ring-2 ring-brand/30" : "border-border bg-card hover:border-brand/60",
                  )}
                >
                  <input type="radio" name="type" value={key} checked={selected} onChange={() => setType(key)} className="sr-only" />
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-bold">{t(`types.${key}`)}</span>
                    {selected && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-brand text-white">
                        <Check className="size-3.5" aria-hidden />
                      </span>
                    )}
                  </span>
                  <span className="mt-2 block text-sm text-muted">
                    {tc("from")} {formatUsd(TYPE_CONFIG[key].base)}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* 2 — pages */}
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="pages" className="text-lg font-extrabold">
              2. {t("step.pages")}
            </label>
            <output htmlFor="pages" className="rounded-full bg-brand/10 px-4 py-1 text-sm font-extrabold text-brand">
              {pagesLabel}
            </output>
          </div>
          <input
            id="pages"
            type="range"
            min={PAGES_MIN}
            max={PAGES_MAX}
            step={1}
            value={pages}
            onChange={(e) => setPages(Number(e.target.value))}
            aria-valuetext={pagesLabel}
            className="mt-5 h-2 w-full cursor-pointer appearance-none rounded-full bg-border accent-[var(--brand)]"
          />
          <div className="mt-2 flex justify-between text-xs text-muted" aria-hidden>
            <span>{PAGES_MIN}</span>
            <span>{PAGES_MAX}+</span>
          </div>
          <p className="mt-2 text-sm text-muted">
            {t("pagesHint")} {t("pagesIncluded", { count: cfg.includedPages })}
          </p>
        </div>

        {/* 3 — add-ons */}
        <fieldset>
          <legend className="text-lg font-extrabold">3. {t("step.addons")}</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {ADDON_KEYS.map((key) => {
              const included = cfg.includedAddons.includes(key);
              const checked = included || addons.includes(key);
              return (
                <label
                  key={key}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                    checked ? "border-brand bg-brand/5" : "border-border bg-card hover:border-brand/60",
                    included && "cursor-default opacity-90",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={included}
                    onChange={() => toggleAddon(key)}
                    className="size-5 shrink-0 rounded border-border accent-[var(--brand)]"
                  />
                  <span className="flex-1 text-sm font-semibold">{t(`addons.${key}`)}</span>
                  {included ? (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">{t("included")}</span>
                  ) : (
                    <span className="text-sm font-bold text-muted">+{formatUsd(ADDON_CONFIG[key].usd)}</span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* 4 — priority */}
        <fieldset>
          <legend className="text-lg font-extrabold">4. {t("step.priority")}</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(["STANDARD", "EXPRESS"] as const).map((key) => {
              const selected = priority === key;
              const label = key === "STANDARD" ? "standard" : "express";
              return (
                <label
                  key={key}
                  className={cn(
                    "cursor-pointer rounded-2xl border p-5 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                    selected ? "border-brand bg-brand/5 ring-2 ring-brand/30" : "border-border bg-card hover:border-brand/60",
                  )}
                >
                  <input type="radio" name="priority" value={key} checked={selected} onChange={() => setPriority(key)} className="sr-only" />
                  <span className="flex items-center gap-2 font-bold">
                    {key === "EXPRESS" && <Zap className="size-4 text-cta" aria-hidden />}
                    {t(`priority.${label}`)}
                  </span>
                  <span className="mt-2 block text-sm text-muted">{t(`priority.${label}Note`)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      {/* summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
          <div className="bg-gradient-to-br from-navy to-sky-900 p-7 text-white">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-300">{t("summary")}</p>
            <p className="mt-4 text-sm text-slate-300">{t("priceRange")}</p>
            <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">{formatUsdRange(result.minUsd, result.maxUsd)}</p>
            <p className="mt-5 flex items-center gap-2 text-sm text-slate-200">
              <Clock className="size-4 text-sky-300" aria-hidden />
              <span className="text-slate-300">{t("timeline")}:</span>
              <strong>{t("timelineValue", { min: result.minDays, max: result.maxDays })}</strong>
            </p>
          </div>

          <div className="p-7">
            <h2 className="text-sm font-bold">{t("breakdown")}</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <Row label={`${t("basePackage")} — ${t(`types.${type}`)}`} value={formatUsd(result.baseUsd)} />
              {result.extraPages > 0 && <Row label={`${t("extraPages")} (${result.extraPages})`} value={`+${formatUsd(result.extraPagesUsd)}`} />}
              {result.addons.map((a) => (
                <Row key={a.key} label={t(`addons.${a.key}`)} value={a.included ? t("included") : `+${formatUsd(a.usd)}`} muted={a.included} />
              ))}
              {result.expressUsd > 0 && <Row label={t("expressSurcharge")} value={`+${formatUsd(result.expressUsd)}`} />}
            </dl>

            <Link href={`/quote?${estimateToSearchParams(input).toString()}`} className={cn(buttonVariants({ variant: "primary", size: "lg" }), "mt-7 w-full")}>
              {t("lock")}
              <ArrowRight className="size-5" aria-hidden />
            </Link>
            <p className="mt-4 text-xs text-muted">{t("disclaimer")}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className={cn(muted ? "text-muted" : "text-foreground")}>{label}</dt>
      <dd className={cn("shrink-0 font-bold", muted && "text-emerald-600 dark:text-emerald-400")}>{value}</dd>
    </div>
  );
}
