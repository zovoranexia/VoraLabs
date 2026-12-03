import { Bug, Code, MessageSquare, Palette, Rocket, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container, Section, SectionHeading } from "@/components/ui/section";

const STEPS: { key: "discovery" | "design" | "development" | "qa" | "launch"; icon: LucideIcon }[] = [
  { key: "discovery", icon: MessageSquare },
  { key: "design", icon: Palette },
  { key: "development", icon: Code },
  { key: "qa", icon: Bug },
  { key: "launch", icon: Rocket },
];

export async function ProcessSection() {
  const t = await getTranslations("process");

  return (
    <Section id="process" className="bg-surface">
      <Container>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />

        <ol className="relative mt-16 grid gap-10 md:grid-cols-5 md:gap-6">
          {/* connector line (desktop) */}
          <div aria-hidden className="absolute left-[10%] right-[10%] top-8 hidden h-0.5 bg-gradient-to-r from-brand/10 via-brand to-cta/40 md:block" />
          {STEPS.map(({ key, icon: Icon }, i) => (
            <li key={key} className="relative flex gap-5 md:flex-col md:items-center md:gap-0 md:text-center">
              <span className="relative z-10 flex size-16 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-brand shadow-md">
                <Icon className="size-7" aria-hidden />
                <span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-cta text-xs font-extrabold text-white">{i + 1}</span>
              </span>
              <div className="md:mt-6">
                <p className="sr-only">{t("stepLabel", { number: i + 1 })}</p>
                <h3 className="text-lg font-bold">{t(`steps.${key}.title`)}</h3>
                <p className="mt-2 text-sm text-muted">{t(`steps.${key}.description`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
