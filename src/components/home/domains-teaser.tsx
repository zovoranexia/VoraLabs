import { ArrowRight, Globe, Mail, Search, Server, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { Container, Section } from "@/components/ui/section";
import { domainsStoreUrl } from "@/config/domains";
import { Link } from "@/i18n/navigation";

/** Compact homepage band that points visitors to the domain & hosting offer (full page: /domains). */
export async function DomainsTeaser() {
  const t = await getTranslations("domains");

  const chips = [
    { icon: Globe, label: t("products.registration.name") },
    { icon: Server, label: t("products.hosting.name") },
    { icon: Mail, label: t("products.email.name") },
    { icon: ShieldCheck, label: t("products.ssl.name") },
  ];

  return (
    <Section id="domains" className="py-10 sm:py-14">
      <Container>
        <div className="grid items-center gap-8 rounded-[2rem] border border-border bg-surface p-8 sm:p-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-brand">{t("eyebrow")}</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{t("teaserTitle")}</h2>
            <p className="mt-4 max-w-xl text-lg text-pretty text-muted">{t("teaserText")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/domains" className={buttonVariants({ variant: "primary" })}>
                {t("teaserExplore")}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href={domainsStoreUrl()} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
                <Search className="size-4" aria-hidden />
                {t("searchCta")}
                <span className="sr-only"> {t("opensNewTab")}</span>
              </a>
            </div>
          </div>

          <ul className="grid grid-cols-2 gap-3">
            {chips.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-4 text-sm font-semibold">
                <Icon className="size-5 shrink-0 text-brand" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
