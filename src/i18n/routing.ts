import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, LOCALES } from "./languages";

export const routing = defineRouting({
  locales: [...LOCALES],
  defaultLocale: DEFAULT_LOCALE,
  // Always prefix: /en/..., /tet/..., /pt/... — one canonical URL per language for hreflang/SEO.
  localePrefix: "always",
  // Visitor preference persistence (NEXT_LOCALE cookie, 1 year).
  localeCookie: { name: "NEXT_LOCALE", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" },
  localeDetection: true,
});
