import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PreviewViewer } from "@/components/portfolio/preview-viewer";
import { routing } from "@/i18n/routing";
import { getProjectBySlug } from "@/lib/data";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = hasLocale(routing.locales, locale) ? await getProjectBySlug(slug, locale) : null;
  // The viewer is a utility page; keep it out of search results (the case study is the indexable page).
  return { title: project ? `${project.title} — Live preview` : "Live preview", robots: { index: false, follow: false } };
}

export default async function PreviewPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const project = await getProjectBySlug(slug, locale);
  if (!project) notFound();

  return <PreviewViewer slug={project.slug} title={project.title} categoryName={project.categoryName} priceUsd={project.priceUsd} demoUrl={project.demoUrl} demoLogins={project.demoLogins} />;
}
