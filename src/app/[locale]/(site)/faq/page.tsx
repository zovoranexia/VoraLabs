import { CalendarCheck } from "lucide-react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/trust/faq-list";
import { buttonVariants } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/page-seo";
import { getFaqs } from "@/lib/data";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "faq" });
  return buildPageMetadata({ key: "faq", locale, path: "/faq", title: t("title"), description: t("subtitle") });
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [t, faqs] = await Promise.all([getTranslations("faq"), getFaqs(locale)]);

  // FAQPage structured data → eligible for rich results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Container className="max-w-3xl">
        <SectionHeading align="left" eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} className="mb-10 max-w-none" />
        <FaqList faqs={faqs} />

        <div className="mt-16 rounded-3xl bg-gradient-to-br from-navy to-sky-900 p-8 text-center text-white sm:p-10">
          <h2 className="text-2xl font-extrabold">{t("stillQuestions")}</h2>
          <p className="mt-2 text-slate-300">{t("stillQuestionsText")}</p>
          <Link href="/booking" className={`${buttonVariants({ variant: "primary", size: "lg" })} mt-6`}>
            <CalendarCheck className="size-5" aria-hidden />
            {(await getTranslations("nav"))("bookConsultation")}
          </Link>
        </div>
      </Container>
    </div>
  );
}
