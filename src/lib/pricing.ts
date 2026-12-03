/**
 * Project cost estimator — pure functions shared by the browser (live UI) and the server
 * (which recomputes the estimate before storing it on a lead, so a tampered client can't inject prices).
 * All amounts are whole USD.
 */

export const WEBSITE_TYPES = ["LANDING_PAGE", "COMPANY_PROFILE", "ECOMMERCE", "CUSTOM_WEB_APP"] as const;
export type WebsiteTypeKey = (typeof WEBSITE_TYPES)[number];

export const ADDON_KEYS = ["i18n", "payment", "booking", "cms", "seo", "api", "chat"] as const;
export type AddonKey = (typeof ADDON_KEYS)[number];

export const PRIORITIES = ["STANDARD", "EXPRESS"] as const;
export type PriorityKey = (typeof PRIORITIES)[number];

export const PAGES_MIN = 1;
export const PAGES_MAX = 30;

interface TypeConfig {
  base: number;
  /** Pages/screens covered by the base price. */
  includedPages: number;
  extraPageUsd: number;
  minDays: number;
  maxDays: number;
  /** Add-ons that come with the package at no extra cost. */
  includedAddons: AddonKey[];
}

export const TYPE_CONFIG: Record<WebsiteTypeKey, TypeConfig> = {
  LANDING_PAGE: { base: 499, includedPages: 1, extraPageUsd: 120, minDays: 5, maxDays: 10, includedAddons: [] },
  COMPANY_PROFILE: { base: 1250, includedPages: 8, extraPageUsd: 90, minDays: 14, maxDays: 28, includedAddons: [] },
  ECOMMERCE: { base: 3200, includedPages: 10, extraPageUsd: 110, minDays: 28, maxDays: 42, includedAddons: ["payment", "cms"] },
  CUSTOM_WEB_APP: { base: 6500, includedPages: 10, extraPageUsd: 250, minDays: 42, maxDays: 90, includedAddons: ["cms"] },
};

export const ADDON_CONFIG: Record<AddonKey, { usd: number; days: number }> = {
  i18n: { usd: 350, days: 4 },
  payment: { usd: 450, days: 5 },
  booking: { usd: 500, days: 5 },
  cms: { usd: 800, days: 7 },
  seo: { usd: 350, days: 3 },
  api: { usd: 600, days: 6 },
  chat: { usd: 150, days: 1 },
};

/** Express: +30% cost, ~40% shorter timeline (never below 3 days). */
export const EXPRESS_COST_MULTIPLIER = 0.3;
export const EXPRESS_TIME_MULTIPLIER = 0.6;
/** The quoted range brackets the point estimate: -10% … +20%. */
const RANGE_LOW = 0.9;
const RANGE_HIGH = 1.2;

export interface EstimateInput {
  type: WebsiteTypeKey;
  pages: number;
  addons: AddonKey[];
  priority: PriorityKey;
}

export interface EstimateResult {
  input: EstimateInput;
  baseUsd: number;
  includedPages: number;
  extraPages: number;
  extraPagesUsd: number;
  addons: { key: AddonKey; usd: number; included: boolean }[];
  addonsUsd: number;
  expressUsd: number;
  /** Point estimate. */
  totalUsd: number;
  minUsd: number;
  maxUsd: number;
  minDays: number;
  maxDays: number;
}

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

/** Clamp and de-duplicate raw input so any caller (URL params, JSON body) yields a valid EstimateInput. */
export function normalizeEstimateInput(raw: Partial<{ type: unknown; pages: unknown; addons: unknown; priority: unknown }>): EstimateInput {
  const type = (WEBSITE_TYPES as readonly string[]).includes(raw.type as string) ? (raw.type as WebsiteTypeKey) : "COMPANY_PROFILE";
  const pagesNum = Math.round(Number(raw.pages));
  const pages = Number.isFinite(pagesNum) ? Math.min(PAGES_MAX, Math.max(PAGES_MIN, pagesNum)) : TYPE_CONFIG[type].includedPages;
  const addons = Array.isArray(raw.addons)
    ? ADDON_KEYS.filter((k) => (raw.addons as unknown[]).includes(k))
    : [];
  const priority = raw.priority === "EXPRESS" ? "EXPRESS" : "STANDARD";
  return { type, pages, addons, priority };
}

export function calculateEstimate(rawInput: EstimateInput): EstimateResult {
  const input = normalizeEstimateInput(rawInput);
  const cfg = TYPE_CONFIG[input.type];

  const extraPages = Math.max(0, input.pages - cfg.includedPages);
  const extraPagesUsd = extraPages * cfg.extraPageUsd;

  const addons = input.addons.map((key) => {
    const included = cfg.includedAddons.includes(key);
    return { key, included, usd: included ? 0 : ADDON_CONFIG[key].usd };
  });
  const addonsUsd = addons.reduce((sum, a) => sum + a.usd, 0);

  const subtotal = cfg.base + extraPagesUsd + addonsUsd;
  const express = input.priority === "EXPRESS";
  const expressUsd = express ? Math.round(subtotal * EXPRESS_COST_MULTIPLIER) : 0;
  const totalUsd = subtotal + expressUsd;

  // Timeline: base range + ~1 day per 2 extra pages + add-on effort; the upper bound carries 30% contingency.
  const extraDays = Math.ceil(extraPages / 2) + addons.filter((a) => !a.included).reduce((s, a) => s + ADDON_CONFIG[a.key].days, 0);
  let minDays = cfg.minDays + extraDays;
  let maxDays = Math.ceil(cfg.maxDays + extraDays * 1.3);
  if (express) {
    minDays = Math.max(3, Math.ceil(minDays * EXPRESS_TIME_MULTIPLIER));
    maxDays = Math.max(minDays + 2, Math.ceil(maxDays * EXPRESS_TIME_MULTIPLIER));
  }

  const step = totalUsd >= 2000 ? 50 : 10;
  return {
    input,
    baseUsd: cfg.base,
    includedPages: cfg.includedPages,
    extraPages,
    extraPagesUsd,
    addons,
    addonsUsd,
    expressUsd,
    totalUsd,
    minUsd: roundTo(totalUsd * RANGE_LOW, step),
    maxUsd: roundTo(totalUsd * RANGE_HIGH, step),
    minDays,
    maxDays,
  };
}

/** Serialise an estimate to URL params for the "Lock Estimate & Request Quote" hand-off. */
export function estimateToSearchParams(input: EstimateInput): URLSearchParams {
  const p = new URLSearchParams({ service: input.type, pages: String(input.pages), priority: input.priority });
  if (input.addons.length > 0) p.set("addons", input.addons.join(","));
  p.set("from", "estimator");
  return p;
}

/** Parse the same params back (used by the quote page). Returns null unless they came from the estimator. */
export function estimateFromSearchParams(params: Record<string, string | string[] | undefined>): EstimateInput | null {
  const get = (k: string) => (Array.isArray(params[k]) ? params[k]?.[0] : params[k]);
  if (get("from") !== "estimator") return null;
  return normalizeEstimateInput({
    type: get("service"),
    pages: get("pages"),
    addons: (get("addons") ?? "").split(",").filter(Boolean),
    priority: get("priority"),
  });
}
