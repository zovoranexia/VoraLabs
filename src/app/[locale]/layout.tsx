import type { Metadata, Viewport } from "next";
import { Noto_Sans_Khmer, Noto_Sans_Lao, Noto_Sans_Myanmar, Noto_Sans_Thai, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { SITE_URL } from "@/config/site";
import { LANGUAGES, LOCALES } from "@/i18n/languages";
import { routing } from "@/i18n/routing";
import { localeAlternates } from "@/lib/page-seo";
import { getSiteSettings, localizedOr } from "@/lib/settings";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-jakarta", display: "swap" });

// Scripts Plus Jakarta Sans does not cover. `preload: false` keeps them off the critical path: the browser only
// downloads a file when a page actually contains characters of that script (unicode-range).
// (next/font needs literal options — no spreading shared objects.)
const notoThai = Noto_Sans_Thai({ subsets: ["thai"], variable: "--font-noto-thai", display: "swap", preload: false });
// Noto Sans Myanmar is not a variable font on Google Fonts, so the weights the site uses must be listed.
const notoMyanmar = Noto_Sans_Myanmar({ subsets: ["myanmar"], weight: ["400", "600", "800"], variable: "--font-noto-myanmar", display: "swap", preload: false });
const notoKhmer = Noto_Sans_Khmer({ subsets: ["khmer"], variable: "--font-noto-khmer", display: "swap", preload: false });
const notoLao = Noto_Sans_Lao({ subsets: ["lao"], variable: "--font-noto-lao", display: "swap", preload: false });
const fontVariables = [jakarta, notoThai, notoMyanmar, notoKhmer, notoLao].map((f) => f.variable).join(" ");

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "meta" }), getSiteSettings()]);

  const title = localizedOr(settings.defaultTitle, locale, t("siteTitle"));
  const description = localizedOr(settings.defaultDescription, locale, t("siteDescription"));

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: settings.titleTemplate },
    description,
    applicationName: settings.siteName,
    alternates: localeAlternates("", locale),
    verification: {
      ...(settings.searchConsoleVerification ? { google: settings.searchConsoleVerification } : {}),
      ...(settings.bingVerification ? { other: { "msvalidate.01": settings.bingVerification } } : {}),
    },
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title,
      description,
      locale: LANGUAGES[locale].ogLocale,
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => LANGUAGES[l].ogLocale),
      images: settings.defaultOgImage ? [{ url: settings.defaultOgImage, width: 1200, height: 630, alt: settings.siteName }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

// IDs are validated when saved in the CMS; re-check before they are written into a <script>.
const GA4_RE = /^G-[A-Z0-9]{6,14}$/;
const GTM_RE = /^GTM-[A-Z0-9]{4,10}$/;

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Enables static rendering for this locale.
  setRequestLocale(locale);

  const lang = LANGUAGES[locale];
  const settings = await getSiteSettings();
  const gtm = settings.gtmContainerId && GTM_RE.test(settings.gtmContainerId) ? settings.gtmContainerId : null;
  const ga4 = !gtm && settings.ga4MeasurementId && GA4_RE.test(settings.ga4MeasurementId) ? settings.ga4MeasurementId : null;

  return (
    <html lang={lang.htmlLang} dir={lang.dir} className={fontVariables} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        {gtm && (
          <noscript>
            <iframe src={`https://www.googletagmanager.com/ns.html?id=${gtm}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="Google Tag Manager" />
          </noscript>
        )}
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <NextIntlClientProvider>{children}</NextIntlClientProvider>
        </ThemeProvider>

        {gtm && (
          <Script id="gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
          </Script>
        )}
        {ga4 && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
