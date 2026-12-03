import { Gauge, LayoutTemplate, SearchCheck, ShieldCheck, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container, Section, SectionHeading } from "@/components/ui/section";

const GUARANTEES: { key: "ssl" | "speed" | "seo" | "responsive"; icon: LucideIcon }[] = [
  { key: "ssl", icon: ShieldCheck },
  { key: "speed", icon: Gauge },
  { key: "seo", icon: SearchCheck },
  { key: "responsive", icon: LayoutTemplate },
];

const TECH = [
  { slug: "nextjs", name: "Next.js" },
  { slug: "react", name: "React" },
  { slug: "typescript", name: "TypeScript" },
  { slug: "tailwindcss", name: "Tailwind CSS" },
  { slug: "nodejs", name: "Node.js" },
  { slug: "postgresql", name: "PostgreSQL" },
  { slug: "prisma", name: "Prisma" },
  { slug: "docker", name: "Docker" },
  { slug: "cloudflare", name: "Cloudflare" },
];

/** Dark value-proposition band: engineering guarantees + technology showcase. */
export async function TechSection() {
  const t = await getTranslations("techStack");

  return (
    <Section id="tech" className="relative overflow-hidden bg-navy text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-0 size-[480px] rounded-full bg-sky-500/20 blur-3xl" />
        <div className="absolute -right-32 bottom-0 size-[480px] rounded-full bg-orange-500/15 blur-3xl" />
      </div>
      <Container className="relative">
        <SectionHeading invert eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />

        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {GUARANTEES.map(({ key, icon: Icon }) => (
            <div key={key} className="bg-slate-900/80 p-7 backdrop-blur">
              <span className="flex size-12 items-center justify-center rounded-xl bg-sky-400/15 text-sky-300">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-bold">{t(`guarantees.${key}.title`)}</h3>
              <p className="mt-2 text-sm text-slate-300">{t(`guarantees.${key}.description`)}</p>
            </div>
          ))}
        </div>

        <ul className="mt-12 flex flex-wrap items-center justify-center gap-3">
          {TECH.map((tech) => (
            <li key={tech.slug} className="flex h-14 items-center rounded-2xl bg-white px-5 shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/logos/tech/${tech.slug}.svg`} alt={tech.name} width={120} height={36} className="h-8 w-auto" loading="lazy" />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
