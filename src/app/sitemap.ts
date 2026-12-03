import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { LANGUAGES, LOCALES } from "@/i18n/languages";
import { prisma } from "@/lib/prisma";

// Always reflect the current published content (new project / post → appears immediately).
export const dynamic = "force-dynamic";

const STATIC_PAGES = [
  { key: "home", path: "", priority: 1, changeFrequency: "weekly" },
  { key: "portfolio", path: "/portfolio", priority: 0.9, changeFrequency: "weekly" },
  { key: "estimator", path: "/estimator", priority: 0.8, changeFrequency: "monthly" },
  { key: "domains", path: "/domains", priority: 0.7, changeFrequency: "monthly" },
  { key: "booking", path: "/booking", priority: 0.8, changeFrequency: "monthly" },
  { key: "quote", path: "/quote", priority: 0.7, changeFrequency: "monthly" },
  { key: "blog", path: "/blog", priority: 0.8, changeFrequency: "weekly" },
  { key: "faq", path: "/faq", priority: 0.6, changeFrequency: "monthly" },
] as const;

const url = (locale: string, path: string) => `${SITE_URL}/${locale}${path}`;

/** One entry per page per language, each carrying hreflang alternates for every supported language (+ x-default). */
function entriesFor(path: string, lastModified: Date, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]): MetadataRoute.Sitemap {
  const languages = { ...Object.fromEntries(LOCALES.map((l) => [LANGUAGES[l].htmlLang, url(l, path)])), "x-default": url("en", path) };
  return LOCALES.map((locale) => ({ url: url(locale, path), lastModified, changeFrequency, priority, alternates: { languages } }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  let projects: { slug: string; updatedAt: Date }[] = [];
  let posts: { slug: string; updatedAt: Date }[] = [];
  let hidden = new Set<string>();

  try {
    [projects, posts, hidden] = await Promise.all([
      prisma.project.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      prisma.blogPost.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      prisma.pageSeo.findMany({ where: { noIndex: true }, select: { pageKey: true } }).then((rows) => new Set(rows.map((r) => r.pageKey))),
    ]);
  } catch (error) {
    console.error("[sitemap] database unavailable, emitting static pages only:", error);
  }

  return [
    ...STATIC_PAGES.filter((p) => !hidden.has(p.key)).flatMap((p) => entriesFor(p.path, now, p.priority, p.changeFrequency)),
    ...projects.flatMap((p) => entriesFor(`/portfolio/${p.slug}`, p.updatedAt, 0.7, "monthly")),
    ...posts.flatMap((p) => entriesFor(`/blog/${p.slug}`, p.updatedAt, 0.6, "monthly")),
  ];
}
