import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/page-seo";
import { CtaBanner } from "@/components/home/cta-banner";
import { DomainsTeaser } from "@/components/home/domains-teaser";
import { FeaturedProjects } from "@/components/home/featured-projects";
import { Hero } from "@/components/home/hero";
import { MetricsBar } from "@/components/home/metrics-bar";
import { ProcessSection } from "@/components/home/process-section";
import { ServicesSection } from "@/components/home/services-section";
import { TechSection } from "@/components/home/tech-section";
import { LogoMarquee } from "@/components/trust/logo-marquee";
import { TestimonialsSection } from "@/components/trust/testimonials-section";
import { routing } from "@/i18n/routing";
import { getLogos, getMetrics, getProjects, getServices, getTestimonials } from "@/lib/data";

// Content comes from the database (cached 5 min); don't prerender at build time.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  // The homepage title comes from SEO settings (layout default) unless overridden here.
  return buildPageMetadata({ key: "home", locale, path: "", description: t("siteDescription") });
}

/**
 * Hero devices: a fixed dashboard mockup (the former Vektra preview), deliberately NOT tied to the first portfolio
 * card, so changing or reordering portfolio projects never changes the hero artwork.
 */
const HERO_DESKTOP = "/hero/hero-desktop.svg";
const HERO_MOBILE = "/hero/hero-mobile.svg";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [services, metrics, featured, all, testimonials, logos] = await Promise.all([
    getServices(locale),
    getMetrics(locale),
    getProjects(locale, { featuredOnly: true, limit: 4 }),
    getProjects(locale),
    getTestimonials(locale),
    getLogos(),
  ]);

  return (
    <>
      <Hero desktopSrc={HERO_DESKTOP} mobileSrc={HERO_MOBILE} />
      <MetricsBar metrics={metrics} />
      <ServicesSection services={services} />
      <DomainsTeaser />
      <ProcessSection />
      <TechSection />
      <FeaturedProjects projects={featured.length > 0 ? featured : all.slice(0, 4)} />
      <TestimonialsSection items={testimonials} />
      <LogoMarquee logos={logos} />
      <CtaBanner />
    </>
  );
}
