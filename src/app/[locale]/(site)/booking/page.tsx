import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { BookingWidget } from "@/components/booking/booking-widget";
import { Container, SectionHeading } from "@/components/ui/section";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/page-seo";

// Metadata can be overridden in the CMS, so render per request.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "booking" });
  return buildPageMetadata({ key: "booking", locale, path: "/booking", title: t("title"), description: t("subtitle") });
}

export default async function BookingPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("booking");

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container>
        <SectionHeading align="left" eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} className="mb-12 max-w-3xl" />
        <BookingWidget />
      </Container>
    </div>
  );
}
