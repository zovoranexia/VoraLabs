import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PortfolioBrowser } from "@/components/portfolio/portfolio-browser";
import { Container, SectionHeading } from "@/components/ui/section";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/page-seo";
import { getCategories, getProjects } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "portfolio" });
  return buildPageMetadata({ key: "portfolio", locale, path: "/portfolio", title: t("title"), description: t("subtitle") });
}

export default async function PortfolioPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ cat?: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const { cat } = await searchParams;

  const t = await getTranslations("portfolio");
  const [projects, categories] = await Promise.all([getProjects(locale), getCategories(locale)]);

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container>
        <SectionHeading align="left" eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} className="mb-10 max-w-4xl" />
        <PortfolioBrowser projects={projects} categories={categories} initialCategory={cat} />
      </Container>
    </div>
  );
}
