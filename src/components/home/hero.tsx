import { ArrowRight, Check } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { HeroMockup } from "./hero-mockup";

export async function Hero({ desktopSrc, mobileSrc }: { desktopSrc: string; mobileSrc: string }) {
  const t = await getTranslations("hero");
  const g = await getTranslations("techStack.guarantees");

  return (
    <section className="relative overflow-hidden">
      {/* decorative background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-40 -top-40 size-[640px] rounded-full bg-gradient-to-br from-orange-400/25 to-orange-500/5 blur-3xl" />
        <div className="absolute -left-40 top-40 size-[520px] rounded-full bg-gradient-to-br from-sky-400/25 to-transparent blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />
      </div>

      <Container className="grid items-center gap-14 pb-28 pt-12 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-36">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-brand shadow-sm">
            <span className="size-2 rounded-full bg-emerald-500" aria-hidden />
            {t("eyebrow")}
          </p>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-balance sm:text-6xl">
            {t.rich("title", {
              hl: (chunks) => <span className="bg-gradient-to-r from-brand to-cta bg-clip-text text-transparent">{chunks}</span>,
            })}
          </h1>

          <p className="mt-6 max-w-xl text-lg text-pretty text-muted">{t("subtitle")}</p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/booking" className={cn(buttonVariants({ variant: "primary", size: "lg" }))}>
              {t("ctaPrimary")}
              <ArrowRight className="size-5" aria-hidden />
            </Link>
            <Link href="/portfolio" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
              {t("ctaSecondary")}
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted">
            {(["pricing", "speed", "source"] as const).map((k) => (
              <li key={k} className="flex items-center gap-2">
                <Check className="size-4 text-emerald-500" aria-hidden />
                {t(`badges.${k}`)}
              </li>
            ))}
          </ul>
        </div>

        <HeroMockup desktopSrc={desktopSrc} mobileSrc={mobileSrc} speedLabel={g("speed.title")} sslLabel={g("ssl.title")} />
      </Container>
    </section>
  );
}
