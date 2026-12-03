import "server-only";
import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { LANGUAGES, LOCALES, isLocale } from "@/i18n/languages";
import { isLocalizedText, pickText, type LocalizedText } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";
import type { PageSeoKey } from "@/lib/seo-keys";
import { getSiteSettings, localizedOr } from "@/lib/settings";

interface PageSeoRow {
  title: LocalizedText | null;
  description: LocalizedText | null;
  ogImage: string | null;
  noIndex: boolean;
}

export const getPageSeo = unstable_cache(
  async (key: string): Promise<PageSeoRow | null> => {
    try {
      const row = await prisma.pageSeo.findUnique({ where: { pageKey: key } });
      if (!row) return null;
      return { title: isLocalizedText(row.title) ? row.title : null, description: isLocalizedText(row.description) ? row.description : null, ogImage: row.ogImage, noIndex: row.noIndex };
    } catch (error) {
      console.error("[page-seo] load failed:", error);
      return null;
    }
  },
  ["page-seo"],
  { revalidate: 300, tags: ["content"] },
);

/** hreflang map for a path that exists in every language (e.g. "/portfolio" or "" for the homepage). */
export function localeAlternates(path: string, locale: string): NonNullable<Metadata["alternates"]> {
  return {
    canonical: `/${locale}${path}`,
    languages: { ...Object.fromEntries(LOCALES.map((l) => [LANGUAGES[l].htmlLang, `/${l}${path}`])), "x-default": `/en${path}` },
  };
}

/**
 * Metadata for a static page: CMS overrides (title / description / OG image / no-index) win over the built-in
 * translated text. `title` is the *page* title; the layout's template adds the site name.
 * Next.js replaces (not merges) `openGraph`, so the site-wide parts are re-applied here.
 */
export async function buildPageMetadata({ key, locale, path, title, description }: { key: PageSeoKey; locale: string; path: string; title?: string; description: string }): Promise<Metadata> {
  const [seo, settings] = await Promise.all([getPageSeo(key), getSiteSettings()]);
  const finalTitle = seo?.title ? pickText(seo.title, locale) : title;
  const finalDescription = seo?.description ? pickText(seo.description, locale) : description;
  const ogTitle = finalTitle ?? localizedOr(settings.defaultTitle, locale, settings.siteName);
  const ogImage = seo?.ogImage || settings.defaultOgImage;

  return {
    ...(finalTitle ? { title: finalTitle } : {}),
    description: finalDescription,
    alternates: localeAlternates(path, locale),
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title: ogTitle,
      description: finalDescription,
      ...(isLocale(locale) ? { locale: LANGUAGES[locale].ogLocale } : {}),
      ...(ogImage ? { images: [{ url: ogImage, width: 1200, height: 630 }] } : {}),
    },
    ...(seo?.noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
