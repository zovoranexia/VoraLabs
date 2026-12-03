import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { QuoteForm } from "@/components/quote/quote-form";
import { Container, SectionHeading } from "@/components/ui/section";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/page-seo";
import { getProjectBySlug } from "@/lib/data";
import { calculateEstimate, estimateFromSearchParams, WEBSITE_TYPES } from "@/lib/pricing";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "quote" });
  return buildPageMetadata({ key: "quote", locale, path: "/quote", title: t("title"), description: t("subtitle") });
}

export default async function QuotePage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const query = await searchParams;
  const first = (k: string) => (Array.isArray(query[k]) ? query[k]?.[0] : query[k]);
  const t = await getTranslations("quote");

  // "Lock Estimate & Request Quote" hand-off → recompute on the server and prefill.
  const estimateInput = estimateFromSearchParams(query);
  const estimate = estimateInput ? calculateEstimate(estimateInput) : null;

  const slug = first("project");
  const project = slug && /^[a-z0-9-]+$/.test(slug) ? await getProjectBySlug(slug, locale) : null;

  const service = first("service");
  const serviceType = estimate?.input.type ?? ((WEBSITE_TYPES as readonly string[]).includes(service ?? "") ? service : undefined);

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container className="max-w-3xl">
        <SectionHeading align="left" eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} className="mb-10 max-w-none" />
        <QuoteForm
          defaults={{ serviceType, budgetUsd: estimate ? String(estimate.totalUsd) : "", projectSlug: project?.slug }}
          projectTitle={project?.title}
          estimate={estimate}
        />
      </Container>
    </div>
  );
}
