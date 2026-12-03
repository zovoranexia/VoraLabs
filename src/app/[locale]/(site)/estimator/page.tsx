import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Estimator } from "@/components/estimator/estimator";
import { Container, SectionHeading } from "@/components/ui/section";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/page-seo";
import { normalizeEstimateInput, TYPE_CONFIG } from "@/lib/pricing";

// Metadata can be overridden in the CMS, so render per request.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "estimator" });
  return buildPageMetadata({ key: "estimator", locale, path: "/estimator", title: t("title"), description: t("subtitle") });
}

export default async function EstimatorPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const query = await searchParams;
  const first = (k: string) => (Array.isArray(query[k]) ? query[k]?.[0] : query[k]);

  const t = await getTranslations("estimator");
  // Allow deep links like /estimator?type=ECOMMERCE
  const base = normalizeEstimateInput({ type: first("type") ?? first("service") });
  const initial = { ...base, pages: first("pages") ? normalizeEstimateInput({ type: base.type, pages: first("pages") }).pages : TYPE_CONFIG[base.type].includedPages };

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container>
        <SectionHeading align="left" eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} className="mb-12 max-w-3xl" />
        <Estimator initial={initial} />
      </Container>
    </div>
  );
}
