/**
 * Single source of truth for supported languages.
 * Imported by routing, seeding, sitemap, the language switcher and the CMS tab inputs.
 * Keep this file free of framework imports so it can also run under `tsx` (seed / scripts).
 */

export const LOCALES = ["en", "tet", "pt", "id", "zh", "ko"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export interface LanguageMeta {
  code: Locale;
  /** Name in its own language (shown in the switcher). */
  nativeName: string;
  /** English name (shown in the CMS). */
  englishName: string;
  /** Short badge shown next to / instead of a flag. */
  badge: string;
  flag: string;
  /** Locale passed to Intl.* — Tetun has no CLDR data, so numbers/dates use Timor-Leste Portuguese conventions. */
  intlLocale: string;
  /** Value for <html lang>. */
  htmlLang: string;
  /** Open Graph locale. */
  ogLocale: string;
  /** Text direction (all current languages are LTR). */
  dir: "ltr" | "rtl";
}

export const LANGUAGES: Record<Locale, LanguageMeta> = {
  en: { code: "en", nativeName: "English", englishName: "English", badge: "EN", flag: "🇬🇧", intlLocale: "en-US", htmlLang: "en", ogLocale: "en_US", dir: "ltr" },
  tet: { code: "tet", nativeName: "Tetun", englishName: "Tetum", badge: "TET", flag: "🇹🇱", intlLocale: "pt-TL", htmlLang: "tet", ogLocale: "tet_TL", dir: "ltr" },
  pt: { code: "pt", nativeName: "Português", englishName: "Portuguese", badge: "PT", flag: "🇵🇹", intlLocale: "pt-PT", htmlLang: "pt", ogLocale: "pt_PT", dir: "ltr" },
  id: { code: "id", nativeName: "Bahasa Indonesia", englishName: "Indonesian", badge: "ID", flag: "🇮🇩", intlLocale: "id-ID", htmlLang: "id", ogLocale: "id_ID", dir: "ltr" },
  zh: { code: "zh", nativeName: "简体中文", englishName: "Chinese (Simplified)", badge: "ZH", flag: "🇨🇳", intlLocale: "zh-CN", htmlLang: "zh-Hans", ogLocale: "zh_CN", dir: "ltr" },
  ko: { code: "ko", nativeName: "한국어", englishName: "Korean", badge: "KO", flag: "🇰🇷", intlLocale: "ko-KR", htmlLang: "ko", ogLocale: "ko_KR", dir: "ltr" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}
