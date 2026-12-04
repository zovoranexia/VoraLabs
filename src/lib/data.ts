import "server-only";
import { unstable_cache } from "next/cache";
import { type DemoLogin, isLocalizedText, parseDemoLogins, pickText, pickTextList, type ProjectResult } from "@/lib/content-types";
import { prisma } from "@/lib/prisma";

/**
 * Public read-model for the marketing site. Everything returned here is plain, serialisable data with
 * localised text already resolved for the requested locale (English fallback applied).
 * Results are cached for 5 minutes and can be invalidated with revalidateTag("content") from the CMS.
 */

const CACHE = { revalidate: 300, tags: ["content"] };

export interface ProjectCardData {
  id: string;
  slug: string;
  title: string;
  summary: string;
  categorySlug: string;
  categoryName: string;
  priceUsd: number;
  previewImage: string;
  techStack: string[];
  tags: string[];
  featured: boolean;
  publishedAt: string;
  demoUrl: string;
}

export interface ProjectDetailData extends ProjectCardData {
  clientName: string;
  industry: string | null;
  challenge: string;
  solution: string;
  features: string[];
  results: { value: string; label: string }[];
  desktopImage: string;
  mobileImage: string | null;
  screenshots: string[];
  demoIsExternal: boolean;
  demoLogins: DemoLogin[];
  deliveryDays: number;
  compatibleBrowsers: string[];
  highResolution: boolean;
  responsive: boolean;
  includesSourceCode: boolean;
  perfScore: number;
  accessibilityScore: number;
  seoScore: number;
  bestPracticesScore: number;
  lcpMs: number;
  clsScore: number;
  inpMs: number;
  updatedAt: string;
  ogImage: string | null;
}

export interface CategoryData {
  slug: string;
  name: string;
}

export interface ServiceData {
  slug: string;
  type: "LANDING_PAGE" | "COMPANY_PROFILE" | "ECOMMERCE" | "CUSTOM_WEB_APP";
  name: string;
  tagline: string;
  features: string[];
  priceUsd: number;
  deliveryMinDays: number;
  deliveryMaxDays: number;
  popular: boolean;
}

export interface MetricData {
  key: string;
  value: number;
  suffix: string;
  label: string;
}

/** Log and return a fallback so a database hiccup degrades a section instead of failing the whole page. */
async function safe<T>(label: string, fallback: T, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    console.error(`[data] ${label} failed:`, error);
    return fallback;
  }
}

const projectInclude = { category: { select: { slug: true, name: true } } } as const;

type ProjectRow = Awaited<ReturnType<typeof prisma.project.findFirstOrThrow<{ include: typeof projectInclude }>>>;

function toCard(p: ProjectRow, locale: string): ProjectCardData {
  return {
    id: p.id,
    slug: p.slug,
    title: pickText(p.title, locale),
    summary: pickText(p.summary, locale),
    categorySlug: p.category.slug,
    categoryName: pickText(p.category.name, locale),
    priceUsd: p.priceUsd,
    previewImage: p.previewImage,
    techStack: p.techStack,
    tags: p.tags,
    featured: p.featured,
    publishedAt: (p.publishedAt ?? p.createdAt).toISOString(),
    demoUrl: p.demoUrl,
  };
}

export const getCategories = unstable_cache(
  async (locale: string): Promise<CategoryData[]> =>
    safe("categories", [], async () => {
      const rows = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
      return rows.map((c) => ({ slug: c.slug, name: pickText(c.name, locale) }));
    }),
  ["categories"],
  CACHE,
);

export const getProjects = unstable_cache(
  async (locale: string, options: { featuredOnly?: boolean; limit?: number } = {}): Promise<ProjectCardData[]> =>
    safe("projects", [], async () => {
      const rows = await prisma.project.findMany({
        where: { status: "PUBLISHED", ...(options.featuredOnly ? { featured: true } : {}) },
        include: projectInclude,
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
        ...(options.limit ? { take: options.limit } : {}),
      });
      return rows.map((p) => toCard(p, locale));
    }),
  ["projects"],
  CACHE,
);

export const getProjectBySlug = unstable_cache(
  async (slug: string, locale: string): Promise<ProjectDetailData | null> => {
    const p = await prisma.project.findFirst({ where: { slug, status: "PUBLISHED" }, include: projectInclude });
    if (!p) return null;
    const results = (Array.isArray(p.results) ? (p.results as unknown as ProjectResult[]) : [])
      .filter((r) => r && typeof r.value === "string" && isLocalizedText(r.label))
      .map((r) => ({ value: r.value, label: pickText(r.label, locale) }));

    return {
      ...toCard(p, locale),
      clientName: p.clientName,
      industry: p.industry,
      challenge: pickText(p.challenge, locale),
      solution: pickText(p.solution, locale),
      features: pickTextList(p.features, locale),
      results,
      desktopImage: p.desktopImage,
      mobileImage: p.mobileImage,
      screenshots: p.screenshots,
      demoIsExternal: p.demoIsExternal,
      demoLogins: parseDemoLogins(p.demoLogins),
      deliveryDays: p.deliveryDays,
      compatibleBrowsers: p.compatibleBrowsers,
      highResolution: p.highResolution,
      responsive: p.responsive,
      includesSourceCode: p.includesSourceCode,
      perfScore: p.perfScore,
      accessibilityScore: p.accessibilityScore,
      seoScore: p.seoScore,
      bestPracticesScore: p.bestPracticesScore,
      lcpMs: p.lcpMs,
      clsScore: Number(p.clsScore),
      inpMs: p.inpMs,
      updatedAt: p.updatedAt.toISOString(),
      ogImage: p.ogImage,
    };
  },
  ["project-by-slug"],
  CACHE,
);

export const getRelatedProjects = unstable_cache(
  async (slug: string, categorySlug: string, locale: string): Promise<ProjectCardData[]> =>
    safe("related projects", [], async () => {
      const rows = await prisma.project.findMany({
        where: { status: "PUBLISHED", slug: { not: slug } },
        include: projectInclude,
        orderBy: [{ sortOrder: "asc" }],
      });
      // Same category first, then the rest, capped at 3.
      const sorted = [...rows.filter((r) => r.category.slug === categorySlug), ...rows.filter((r) => r.category.slug !== categorySlug)];
      return sorted.slice(0, 3).map((p) => toCard(p, locale));
    }),
  ["related-projects"],
  CACHE,
);

export const getAllProjectSlugs = unstable_cache(
  async (): Promise<string[]> =>
    safe("project slugs", [], async () => (await prisma.project.findMany({ where: { status: "PUBLISHED" }, select: { slug: true } })).map((p) => p.slug)),
  ["project-slugs"],
  CACHE,
);

export const getServices = unstable_cache(
  async (locale: string): Promise<ServiceData[]> =>
    safe("services", [], async () => {
      const rows = await prisma.servicePackage.findMany({ where: { status: "PUBLISHED" }, orderBy: { sortOrder: "asc" } });
      return rows.map((s) => ({
        slug: s.slug,
        type: s.type,
        name: pickText(s.name, locale),
        tagline: pickText(s.tagline, locale),
        features: pickTextList(s.features, locale),
        priceUsd: s.priceUsd,
        deliveryMinDays: s.deliveryMinDays,
        deliveryMaxDays: s.deliveryMaxDays,
        popular: s.popular,
      }));
    }),
  ["services"],
  CACHE,
);

export const getMetrics = unstable_cache(
  async (locale: string): Promise<MetricData[]> =>
    safe("metrics", [], async () => {
      const row = await prisma.siteSettings.findUnique({ where: { id: "global" }, select: { metrics: true } });
      if (!row || !Array.isArray(row.metrics)) return [];
      return (row.metrics as unknown as { key: string; value: number; suffix?: string; label: unknown }[])
        .filter((m) => typeof m.key === "string" && typeof m.value === "number")
        .map((m) => ({ key: m.key, value: m.value, suffix: m.suffix ?? "", label: pickText(m.label, locale) }));
    }),
  ["metrics"],
  CACHE,
);

// ── Trust & content (Phase 3) ────────────────────────────────────────────────

export interface TestimonialData {
  id: string;
  authorName: string;
  jobTitle: string;
  company: string;
  rating: number;
  quote: string;
  verified: boolean;
  avatarUrl: string | null;
  project: { slug: string; title: string } | null;
}

export const getTestimonials = unstable_cache(
  async (locale: string): Promise<TestimonialData[]> =>
    safe("testimonials", [], async () => {
      const rows = await prisma.testimonial.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { sortOrder: "asc" },
        include: { project: { select: { slug: true, title: true, status: true } } },
      });
      return rows.map((t) => ({
        id: t.id,
        authorName: t.authorName,
        jobTitle: pickText(t.jobTitle, locale),
        company: t.company,
        rating: t.rating,
        quote: pickText(t.quote, locale),
        verified: t.verified,
        avatarUrl: t.avatarUrl,
        project: t.project && t.project.status === "PUBLISHED" ? { slug: t.project.slug, title: pickText(t.project.title, locale) } : null,
      }));
    }),
  ["testimonials"],
  CACHE,
);

export interface LogoData {
  id: string;
  kind: "CLIENT" | "TECH";
  name: string;
  logoUrl: string;
  url: string | null;
}

export const getLogos = unstable_cache(
  async (): Promise<LogoData[]> =>
    safe("logos", [], async () => {
      const rows = await prisma.clientLogo.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ kind: "asc" }, { sortOrder: "asc" }] });
      return rows.map((r) => ({ id: r.id, kind: r.kind, name: r.name, logoUrl: r.logoUrl, url: r.url }));
    }),
  ["logos"],
  CACHE,
);

export interface FaqData {
  id: string;
  group: string;
  question: string;
  answer: string;
}

export const getFaqs = unstable_cache(
  async (locale: string): Promise<FaqData[]> =>
    safe("faqs", [], async () => {
      const rows = await prisma.faq.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ group: "asc" }, { sortOrder: "asc" }] });
      return rows.map((f) => ({ id: f.id, group: f.group, question: pickText(f.question, locale), answer: pickText(f.answer, locale) }));
    }),
  ["faqs"],
  CACHE,
);

export interface BlogCardData {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  coverImage: string;
  authorName: string;
  readingMinutes: number;
  publishedAt: string;
}

export interface BlogPostData extends BlogCardData {
  content: string;
  authorRole: string | null;
  tags: string[];
  updatedAt: string;
}

type BlogRow = Awaited<ReturnType<typeof prisma.blogPost.findFirstOrThrow>>;

const toBlogCard = (p: BlogRow, locale: string): BlogCardData => ({
  slug: p.slug,
  category: p.category,
  title: pickText(p.title, locale),
  excerpt: pickText(p.excerpt, locale),
  coverImage: p.coverImage,
  authorName: p.authorName,
  readingMinutes: p.readingMinutes,
  publishedAt: (p.publishedAt ?? p.createdAt).toISOString(),
});

export const getBlogPosts = unstable_cache(
  async (locale: string, category?: string): Promise<BlogCardData[]> =>
    safe("blog posts", [], async () => {
      const rows = await prisma.blogPost.findMany({
        where: { status: "PUBLISHED", ...(category ? { category } : {}) },
        orderBy: { publishedAt: "desc" },
      });
      return rows.map((p) => toBlogCard(p, locale));
    }),
  ["blog-posts"],
  CACHE,
);

export const getBlogPost = unstable_cache(
  async (slug: string, locale: string): Promise<BlogPostData | null> => {
    const p = await prisma.blogPost.findFirst({ where: { slug, status: "PUBLISHED" } });
    if (!p) return null;
    return { ...toBlogCard(p, locale), content: pickText(p.content, locale), authorRole: p.authorRole, tags: p.tags, updatedAt: p.updatedAt.toISOString() };
  },
  ["blog-post"],
  CACHE,
);

export const getRelatedPosts = unstable_cache(
  async (slug: string, category: string, locale: string): Promise<BlogCardData[]> =>
    safe("related posts", [], async () => {
      const rows = await prisma.blogPost.findMany({ where: { status: "PUBLISHED", slug: { not: slug } }, orderBy: { publishedAt: "desc" } });
      const sorted = [...rows.filter((r) => r.category === category), ...rows.filter((r) => r.category !== category)];
      return sorted.slice(0, 3).map((p) => toBlogCard(p, locale));
    }),
  ["related-posts"],
  CACHE,
);
