import "server-only";
import { unstable_cache } from "next/cache";
import { CONTACT, SITE_NAME } from "@/config/site";
import { isLocalizedText, pickText, type LocalizedText } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";

export interface SiteSettingsData {
  siteName: string;
  titleTemplate: string;
  defaultTitle: LocalizedText | null;
  defaultDescription: LocalizedText | null;
  defaultOgImage: string | null;
  searchConsoleVerification: string | null;
  bingVerification: string | null;
  ga4MeasurementId: string | null;
  gtmContainerId: string | null;
  whatsappNumber: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  address: string | null;
}

const DEFAULTS: SiteSettingsData = {
  siteName: SITE_NAME,
  titleTemplate: `%s | ${SITE_NAME}`,
  defaultTitle: null,
  defaultDescription: null,
  defaultOgImage: "/brand/og-default.svg",
  searchConsoleVerification: null,
  bingVerification: null,
  ga4MeasurementId: null,
  gtmContainerId: null,
  whatsappNumber: null,
  contactEmail: null,
  contactPhone: null,
  address: null,
};

/** Site-wide settings managed in the CMS (SEO & analytics). Falls back to defaults if the DB is unreachable. */
export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettingsData> => {
    try {
      const row = await prisma.siteSettings.findUnique({ where: { id: "global" } });
      if (!row) return DEFAULTS;
      return {
        siteName: row.siteName || DEFAULTS.siteName,
        titleTemplate: row.titleTemplate.includes("%s") ? row.titleTemplate : DEFAULTS.titleTemplate,
        defaultTitle: isLocalizedText(row.defaultTitle) ? row.defaultTitle : null,
        defaultDescription: isLocalizedText(row.defaultDescription) ? row.defaultDescription : null,
        defaultOgImage: row.defaultOgImage ?? DEFAULTS.defaultOgImage,
        searchConsoleVerification: row.searchConsoleVerification,
        bingVerification: row.bingVerification,
        ga4MeasurementId: row.ga4MeasurementId,
        gtmContainerId: row.gtmContainerId,
        whatsappNumber: row.whatsappNumber,
        contactEmail: row.contactEmail,
        contactPhone: row.contactPhone,
        address: row.address,
      };
    } catch (error) {
      console.error("[settings] load failed:", error);
      return DEFAULTS;
    }
  },
  ["site-settings"],
  { revalidate: 300, tags: ["content"] },
);

/** CMS value first, environment default second. */
export async function getContact(): Promise<{ whatsappNumber: string; email: string; phone: string; address: string }> {
  const s = await getSiteSettings();
  return {
    whatsappNumber: s.whatsappNumber || CONTACT.whatsappNumber,
    email: s.contactEmail || CONTACT.email,
    phone: s.contactPhone ?? "",
    address: s.address ?? "",
  };
}

export const localizedOr = (value: LocalizedText | null, locale: string, fallback: string) => (value ? pickText(value, locale) : fallback);
