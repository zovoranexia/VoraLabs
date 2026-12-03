import { CURRENCY } from "@/config/site";

// A fixed "en-US" formatter keeps USD output identical in every language: $499, $1,250, $12,400.
const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: CURRENCY, maximumFractionDigits: 0, minimumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: CURRENCY, maximumFractionDigits: 2, minimumFractionDigits: 2 });

/** formatUsd(1250) → "$1,250" */
export function formatUsd(amount: number): string {
  return whole.format(amount);
}

/** formatUsdPrecise(1250.5) → "$1,250.50" */
export function formatUsdPrecise(amount: number): string {
  return cents.format(amount);
}

/** formatUsdRange(1200, 1800) → "$1,200 – $1,800" */
export function formatUsdRange(min: number, max: number): string {
  return min === max ? formatUsd(min) : `${formatUsd(min)} – ${formatUsd(max)}`;
}
