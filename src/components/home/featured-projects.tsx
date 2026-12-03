import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ProjectCard } from "@/components/portfolio/project-card";
import { buttonVariants } from "@/components/ui/button";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";
import type { ProjectCardData } from "@/lib/data";

export async function FeaturedProjects({ projects }: { projects: ProjectCardData[] }) {
  const t = await getTranslations("portfolio");
  if (projects.length === 0) return null;

  return (
    <Section id="work">
      <Container>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/portfolio" className={buttonVariants({ variant: "dark", size: "lg" })}>
            {t("viewAllProjects")}
            <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>
      </Container>
    </Section>
  );
}
