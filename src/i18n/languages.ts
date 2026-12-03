/**
 * Single source of truth for supported languages.
 * Imported by routing, seeding, sitemap, the language switcher and the CMS tab inputs.
 * Keep this file free of framework imports so it can also run under `tsx` (seed / scripts).
 */

/** Order = order in the language picker and in the CMS language tabs. */
export const LOCALES = ["en", "tet", "pt", "id", "ms", "fil", "vi", "th", "my", "km", "lo", "zh", "ko"] as const;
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
  /** ISO 3166-1 alpha-2 (lowercase) of the flag file in /public/flags/<code>.svg. */
  flagCode: string;
  /**
   * Locale passed to Intl.* — Tetun has no CLDR data, so numbers/dates use Timor-Leste Portuguese conventions.
   * Thai and Burmese pin the Gregorian calendar / Latin digits so prices and dates match the rest of the site.
   */
  intlLocale: string;
  /** Value for <html lang>. */
  htmlLang: string;
  /** Open Graph locale. */
  ogLocale: string;
  /** Text direction (all current languages are LTR). */
  dir: "ltr" | "rtl";
}

export const LANGUAGES: Record<Locale, LanguageMeta> = {
  en: { code: "en", nativeName: "English", englishName: "English", badge: "EN", flagCode: "gb", intlLocale: "en-US", htmlLang: "en", ogLocale: "en_US", dir: "ltr" },
  tet: { code: "tet", nativeName: "Tetun", englishName: "Tetum", badge: "TET", flagCode: "tl", intlLocale: "pt-TL", htmlLang: "tet", ogLocale: "tet_TL", dir: "ltr" },
  pt: { code: "pt", nativeName: "Português", englishName: "Portuguese", badge: "PT", flagCode: "pt", intlLocale: "pt-PT", htmlLang: "pt", ogLocale: "pt_PT", dir: "ltr" },
  id: { code: "id", nativeName: "Bahasa Indonesia", englishName: "Indonesian", badge: "ID", flagCode: "id", intlLocale: "id-ID", htmlLang: "id", ogLocale: "id_ID", dir: "ltr" },
  ms: { code: "ms", nativeName: "Bahasa Melayu", englishName: "Malay", badge: "MS", flagCode: "my", intlLocale: "ms-MY", htmlLang: "ms", ogLocale: "ms_MY", dir: "ltr" },
  fil: { code: "fil", nativeName: "Filipino", englishName: "Filipino", badge: "FIL", flagCode: "ph", intlLocale: "fil-PH", htmlLang: "fil", ogLocale: "fil_PH", dir: "ltr" },
  vi: { code: "vi", nativeName: "Tiếng Việt", englishName: "Vietnamese", badge: "VI", flagCode: "vn", intlLocale: "vi-VN", htmlLang: "vi", ogLocale: "vi_VN", dir: "ltr" },
  th: { code: "th", nativeName: "ไทย", englishName: "Thai", badge: "TH", flagCode: "th", intlLocale: "th-TH-u-ca-gregory", htmlLang: "th", ogLocale: "th_TH", dir: "ltr" },
  my: { code: "my", nativeName: "မြန်မာ", englishName: "Burmese", badge: "MY", flagCode: "mm", intlLocale: "my-MM-u-nu-latn", htmlLang: "my", ogLocale: "my_MM", dir: "ltr" },
  km: { code: "km", nativeName: "ខ្មែរ", englishName: "Khmer", badge: "KM", flagCode: "kh", intlLocale: "km-KH-u-nu-latn", htmlLang: "km", ogLocale: "km_KH", dir: "ltr" },
  lo: { code: "lo", nativeName: "ລາວ", englishName: "Lao", badge: "LO", flagCode: "la", intlLocale: "lo-LA-u-nu-latn", htmlLang: "lo", ogLocale: "lo_LA", dir: "ltr" },
  zh: { code: "zh", nativeName: "简体中文", englishName: "Chinese (Simplified)", badge: "ZH", flagCode: "cn", intlLocale: "zh-CN", htmlLang: "zh-Hans", ogLocale: "zh_CN", dir: "ltr" },
  ko: { code: "ko", nativeName: "한국어", englishName: "Korean", badge: "KO", flagCode: "kr", intlLocale: "ko-KR", htmlLang: "ko", ogLocale: "ko_KR", dir: "ltr" },
};

/** Public path of a language's flag image. */
export const flagSrc = (code: Locale): string => `/flags/${LANGUAGES[code].flagCode}.svg`;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}
