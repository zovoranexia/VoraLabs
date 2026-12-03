import { ArrowUpRight, CalendarCheck, Cpu, Globe, Layers, LayoutTemplate, Mail, Search, Server, ShieldCheck, ArrowRightLeft, Handshake, Rocket, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/section";
import { DOMAIN_PRODUCTS, type DomainProductKey, domainsStoreUrl } from "@/config/domains";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/page-seo";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

const ICONS: Record<DomainProductKey, ComponentType<{ className?: string }>> = {
  registration: Globe,
  transfer: ArrowRightLeft,
  hosting: Server,
  wordpress: Layers,
  email: Mail,
  ssl: ShieldCheck,
  vps: Cpu,
  builder: LayoutTemplate,
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "domains" });
  return buildPageMetadata({ key: "domains", locale, path: "/domains", title: t("eyebrow"), description: t("subtitle") });
}

export default async function DomainsPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("domains");
  const nav = await getTranslations("nav");

  const why = [
    { icon: Handshake, key: "whyOne" },
    { icon: Rocket, key: "whyTwo" },
    { icon: MapPin, key: "whyThree" },
  ] as const;

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={domainsStoreUrl()} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "primary", size: "lg" })}>
            <Search className="size-5" aria-hidden />
            {t("searchCta")}
            <span className="sr-only"> {t("opensNewTab")}</span>
          </a>
          <Link href="/booking" className={buttonVariants({ variant: "outline", size: "lg" })}>
            <CalendarCheck className="size-5" aria-hidden />
            {nav("bookConsultation")}
          </Link>
        </div>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {DOMAIN_PRODUCTS.map((p) => {
            const Icon = ICONS[p.key];
            return (
              <li key={p.key} className="flex">
                <a
                  href={domainsStoreUrl(p.path)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex w-full flex-col rounded-3xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:shadow-xl"
                >
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-extrabold">{t(`products.${p.key}.name`)}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted">{t(`products.${p.key}.text`)}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
                    {t("viewOnStore")}
                    <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                    <span className="sr-only"> {t("opensNewTab")}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        <p className="mt-8 text-center text-sm text-muted">{t("alsoAvailable")}</p>
        <p className="mt-2 text-center text-sm text-muted">{t("storeNote")}</p>

        <div className="mt-20">
          <SectionHeading title={t("whyTitle")} />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {why.map(({ icon: Icon, key }) => (
              <div key={key} className={cn("rounded-3xl border border-border bg-surface p-7")}>
                <Icon className="size-7 text-brand" aria-hidden />
                <h3 className="mt-4 text-lg font-extrabold">{t(`${key}.title`)}</h3>
                <p className="mt-2 text-sm text-muted">{t(`${key}.text`)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-20 overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy via-slate-900 to-sky-900 px-6 py-14 text-center text-white shadow-2xl sm:px-14">
          <div aria-hidden className="absolute -right-20 -top-20 size-72 rounded-full bg-orange-500/30 blur-3xl" />
          <div aria-hidden className="absolute -bottom-24 -left-16 size-72 rounded-full bg-sky-400/25 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{t("ctaTitle")}</h2>
            <p className="mt-4 text-lg text-slate-300">{t("ctaText")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href={domainsStoreUrl()} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "primary", size: "lg" })}>
                <Search className="size-5" aria-hidden />
                {t("searchCta")}
                <span className="sr-only"> {t("opensNewTab")}</span>
              </a>
              <Link href="/booking" className={buttonVariants({ variant: "outline-light", size: "lg" })}>
                <CalendarCheck className="size-5" aria-hidden />
                {nav("bookConsultation")}
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
