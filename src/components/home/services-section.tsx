import { ArrowRight, Check, Clock } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";
import { formatUsd } from "@/lib/currency";
import type { ServiceData } from "@/lib/data";
import { cn } from "@/lib/utils";

export async function ServicesSection({ services }: { services: ServiceData[] }) {
  const t = await getTranslations("services");
  const tc = await getTranslations("common");

  return (
    <Section id="services">
      <Container>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((s) => (
            <article
              key={s.slug}
              className={cn(
                "relative flex flex-col rounded-3xl border bg-card p-7 shadow-sm transition hover:shadow-xl",
                s.popular ? "border-cta ring-2 ring-cta/30 xl:-translate-y-3" : "border-border",
              )}
            >
              {s.popular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-cta px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-white shadow-lg">
                  {t("mostPopular")}
                </span>
              )}
              <h3 className="text-xl font-extrabold">{s.name}</h3>
              <p className="mt-2 min-h-[3.5rem] text-sm text-muted">{s.tagline}</p>

              <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted">{t("startingAt")}</p>
              <p className="text-4xl font-extrabold tracking-tight">{formatUsd(s.priceUsd)}</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                <Clock className="size-4 text-brand" aria-hidden />
                {t("delivery")}: {tc("daysRange", { min: s.deliveryMinDays, max: s.deliveryMaxDays })}
              </p>

              <ul className="mt-6 flex-1 space-y-3 border-t border-border pt-6 text-sm">
                {s.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={`/quote?service=${s.type}`}
                className={cn(buttonVariants({ variant: s.popular ? "primary" : "outline" }), "mt-8 w-full")}
              >
                {t("cta")}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </article>
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-muted">{t("customNote")}</p>
      </Container>
    </Section>
  );
}
