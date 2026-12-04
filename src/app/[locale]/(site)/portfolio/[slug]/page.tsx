import { BadgeCheck, CalendarCheck, Check, ChevronRight, Lock, ShieldCheck, Wallet } from "lucide-react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CaseStudyBanner } from "@/components/portfolio/case-study-banner";
import { DemoLoginCard } from "@/components/portfolio/demo-logins";
import { ProjectCard } from "@/components/portfolio/project-card";
import { ScoreRing } from "@/components/portfolio/score-ring";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { SITE_URL } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { localeAlternates } from "@/lib/page-seo";
import { formatUsd } from "@/lib/currency";
import { getProjectBySlug, getRelatedProjects } from "@/lib/data";
import { formatDiliDate } from "@/lib/time";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const project = await getProjectBySlug(slug, locale);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    alternates: localeAlternates(`/portfolio/${slug}`, locale),
    openGraph: { type: "article", title: project.title, description: project.summary },
  };
}

const paragraphs = (text: string) => text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

export default async function CaseStudyPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const project = await getProjectBySlug(slug, locale);
  if (!project) notFound();

  const [t, tc, tp, tn, related] = await Promise.all([
    getTranslations("caseStudy"),
    getTranslations("common"),
    getTranslations("portfolio"),
    getTranslations("nav"),
    getRelatedProjects(project.slug, project.categorySlug, locale),
  ]);

  const vitals = [
    { key: "lcp", display: `${(project.lcpMs / 1000).toFixed(1)} s`, ratio: project.lcpMs / 4000, good: project.lcpMs <= 2500 },
    { key: "inp", display: `${project.inpMs} ms`, ratio: project.inpMs / 500, good: project.inpMs <= 200 },
    { key: "cls", display: project.clsScore.toFixed(2), ratio: project.clsScore / 0.25, good: project.clsScore <= 0.1 },
  ] as const;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    url: `${SITE_URL}/${locale}/portfolio/${project.slug}`,
    image: `${SITE_URL}${project.previewImage}`,
    dateModified: project.updatedAt,
    keywords: project.tags.join(", "),
    offers: { "@type": "Offer", price: project.priceUsd, priceCurrency: "USD" },
  };

  const deliverables = (["ssl", "responsive", "sourceCode", "support"] as const).filter((k) => k !== "sourceCode" || project.includesSourceCode);

  return (
    <article className="pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <Container className="pt-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-brand">
            {tn("home")}
          </Link>
          <ChevronRight className="size-4" aria-hidden />
          <Link href="/portfolio" className="hover:text-brand">
            {t("breadcrumbPortfolio")}
          </Link>
          <ChevronRight className="size-4" aria-hidden />
          <span aria-current="page" className="font-semibold text-foreground">
            {project.title}
          </span>
        </nav>

        <header className="mt-6 max-w-4xl">
          <Link href={`/portfolio?cat=${project.categorySlug}`} className="inline-block rounded-full bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand">
            {project.categoryName}
          </Link>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">{project.title}</h1>
          <p className="mt-4 text-lg text-muted">{project.summary}</p>
        </header>
      </Container>

      <Container className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ── Left column ─────────────────────────────────────────── */}
        <div className="min-w-0 space-y-16">
          <CaseStudyBanner slug={project.slug} title={project.title} desktopImage={project.desktopImage} mobileImage={project.mobileImage} screenshots={project.screenshots} />

          <section aria-labelledby="challenge" className="grid gap-10 md:grid-cols-2">
            <div>
              <h2 id="challenge" className="text-2xl font-extrabold">
                {t("clientChallenge")}
              </h2>
              <div className="mt-4 space-y-4 text-muted">{paragraphs(project.challenge).map((p, i) => <p key={i}>{p}</p>)}</div>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold">{t("technicalSolution")}</h2>
              <div className="mt-4 space-y-4 text-muted">{paragraphs(project.solution).map((p, i) => <p key={i}>{p}</p>)}</div>
            </div>
          </section>

          {project.features.length > 0 && (
            <section aria-labelledby="features">
              <h2 id="features" className="text-2xl font-extrabold">
                {t("keyFeatures")}
              </h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {project.features.map((f) => (
                  <li key={f} className="flex gap-3 rounded-2xl border border-border bg-card p-4">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                      <Check className="size-4" aria-hidden />
                    </span>
                    <span className="text-sm font-medium">{f}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {project.results.length > 0 && (
            <section aria-labelledby="results" className="rounded-3xl bg-navy p-8 text-white sm:p-10">
              <h2 id="results" className="text-2xl font-extrabold">
                {t("results")}
              </h2>
              <dl className="mt-8 grid gap-8 sm:grid-cols-3">
                {project.results.map((r) => (
                  <div key={r.label}>
                    <dd className="bg-gradient-to-r from-sky-300 to-orange-300 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">{r.value}</dd>
                    <dt className="mt-2 text-sm text-slate-300">{r.label}</dt>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section aria-labelledby="performance">
            <h2 id="performance" className="text-2xl font-extrabold">
              {t("performance")}
            </h2>
            <p className="mt-2 text-sm text-muted">{t("performanceNote")}</p>
            <div className="mt-8 rounded-3xl border border-border bg-card p-6 sm:p-8">
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                <ScoreRing value={project.perfScore} label={t("scores.performance")} />
                <ScoreRing value={project.accessibilityScore} label={t("scores.accessibility")} />
                <ScoreRing value={project.bestPracticesScore} label={t("scores.bestPractices")} />
                <ScoreRing value={project.seoScore} label={t("scores.seo")} />
              </div>
              <ul className="mt-8 grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
                {vitals.map((v) => (
                  <li key={v.key}>
                    <p className="text-xs font-semibold text-muted">{t(`vitals.${v.key}`)}</p>
                    <p className={cn("mt-1 text-2xl font-extrabold", v.good ? "text-emerald-500" : "text-amber-500")}>{v.display}</p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border" aria-hidden>
                      <div className={cn("h-full rounded-full", v.good ? "bg-emerald-500" : "bg-amber-500")} style={{ width: `${Math.min(100, Math.max(6, v.ratio * 100))}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* ── Right column: sticky sidebar ───────────────────────── */}
        {/* Sticky, but scrolls on its own when taller than the viewport so the bottom cards stay reachable. */}
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:pr-1">
          <div className="space-y-5">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("startingPrice")}</p>
              <p className="mt-1 text-5xl font-extrabold tracking-tight">{formatUsd(project.priceUsd)}</p>
              <p className="mt-2 text-xs text-muted">{t("priceNote")}</p>

              <h2 className="mt-6 text-sm font-bold">{t("deliverables")}</h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                {deliverables.map((k) => (
                  <li key={k} className="flex items-center gap-2.5">
                    <Check className="size-4 shrink-0 text-emerald-500" aria-hidden />
                    {t(`deliverable.${k}`)}
                  </li>
                ))}
              </ul>

              <Link href={`/quote?project=${project.slug}`} className={cn(buttonVariants({ variant: "primary", size: "lg" }), "mt-6 w-full")}>
                {t("requestSimilar")}
              </Link>
              <Link href="/booking" className={cn(buttonVariants({ variant: "outline" }), "mt-3 w-full")}>
                <CalendarCheck className="size-4" aria-hidden />
                {t("bookConsultation")}
              </Link>

              <ul className="mt-6 space-y-2.5 border-t border-border pt-5 text-xs font-semibold text-muted">
                <li className="flex items-center gap-2">
                  <Lock className="size-4 text-brand" aria-hidden /> {t("trust.ownership")}
                </li>
                <li className="flex items-center gap-2">
                  <Wallet className="size-4 text-brand" aria-hidden /> {t("trust.payments")}
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-brand" aria-hidden /> {t("trust.warranty")}
                </li>
              </ul>
            </div>

            <DemoLoginCard logins={project.demoLogins} />

            <div className="overflow-hidden rounded-3xl border border-border bg-card">
              <h2 className="flex items-center gap-2 border-b border-border bg-surface px-6 py-4 text-sm font-bold">
                <BadgeCheck className="size-4 text-brand" aria-hidden /> {t("specs.title")}
              </h2>
              <dl className="divide-y divide-border text-sm">
                <Spec label={t("specs.lastUpdate")}>{formatDiliDate(project.updatedAt, locale)}</Spec>
                <Spec label={t("specs.category")}>{project.categoryName}</Spec>
                <Spec label={t("specs.client")}>{project.clientName}</Spec>
                <Spec label={t("specs.techStack")}>{project.techStack.join(", ")}</Spec>
                <Spec label={t("specs.highResolution")}>{project.highResolution ? tc("yes") : tc("no")}</Spec>
                <Spec label={t("specs.browsers")}>{project.compatibleBrowsers.join(", ")}</Spec>
                <Spec label={t("specs.responsive")}>{project.responsive ? tc("yes") : tc("no")}</Spec>
                <Spec label={t("specs.delivery")}>{tc("days", { count: project.deliveryDays })}</Spec>
                <Spec label={t("specs.tags")}>
                  <span className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span key={tag} className="rounded-md bg-surface-strong px-2 py-0.5 text-xs font-medium">
                        {tag}
                      </span>
                    ))}
                  </span>
                </Spec>
              </dl>
            </div>
          </div>
        </aside>
      </Container>

      {related.length > 0 && (
        <Container className="mt-24">
          <h2 className="text-2xl font-extrabold">{t("relatedProjects")}</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
          <div className="mt-8">
            <Link href="/portfolio" className="text-sm font-semibold text-brand hover:underline">
              {tp("viewAllProjects")} →
            </Link>
          </div>
        </Container>
      )}
    </article>
  );
}

function Spec({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 px-6 py-3">
      <dt className="font-medium text-muted">{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}
