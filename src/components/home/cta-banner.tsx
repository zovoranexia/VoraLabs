import { CalendarCheck, Calculator } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";

export async function CtaBanner() {
  const t = await getTranslations("cta");

  return (
    <section className="pb-20 sm:pb-28">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy via-slate-900 to-sky-900 px-6 py-14 text-center text-white shadow-2xl sm:px-14 sm:py-20">
          <div aria-hidden className="absolute -right-20 -top-20 size-80 rounded-full bg-orange-500/30 blur-3xl" />
          <div aria-hidden className="absolute -bottom-24 -left-16 size-80 rounded-full bg-sky-400/25 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">{t("title")}</h2>
            <p className="mt-5 text-lg text-slate-300">{t("subtitle")}</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link href="/booking" className={buttonVariants({ variant: "primary", size: "lg" })}>
                <CalendarCheck className="size-5" aria-hidden />
                {t("primary")}
              </Link>
              <Link href="/estimator" className={buttonVariants({ variant: "outline-light", size: "lg" })}>
                <Calculator className="size-5" aria-hidden />
                {t("secondary")}
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
