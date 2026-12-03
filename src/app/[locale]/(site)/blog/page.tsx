import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { BLOG_CATEGORIES, BlogCard, isBlogCategory } from "@/components/blog/blog-card";
import { Container, SectionHeading } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/page-seo";
import { getBlogPosts } from "@/lib/data";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ category?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "blog" });
  return buildPageMetadata({ key: "blog", locale, path: "/blog", title: t("title"), description: t("subtitle") });
}

export default async function BlogPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const { category } = await searchParams;
  const active = category && isBlogCategory(category) ? category : undefined;

  const [t, posts] = await Promise.all([getTranslations("blog"), getBlogPosts(locale, active)]);

  const pills = [{ key: undefined, label: t("all") }, ...BLOG_CATEGORIES.map((c) => ({ key: c, label: t(`categories.${c}`) }))];

  return (
    <div className="pb-24 pt-12 sm:pt-16">
      <Container>
        <SectionHeading align="left" eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} className="mb-10 max-w-3xl" />

        <nav aria-label={t("eyebrow")} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none]">
          {pills.map((p) => (
            <Link
              key={p.key ?? "all"}
              href={p.key ? `/blog?category=${p.key}` : "/blog"}
              aria-current={active === p.key ? "page" : undefined}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition",
                active === p.key ? "border-brand bg-brand text-white shadow-md shadow-sky-500/25" : "border-border bg-card text-foreground/80 hover:border-brand hover:text-brand",
              )}
            >
              {p.label}
            </Link>
          ))}
        </nav>

        {posts.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p, i) => (
              <BlogCard key={p.slug} post={p} priority={i < 3} />
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-3xl border border-dashed border-border p-12 text-center text-muted">{t("noPosts")}</p>
        )}
      </Container>
    </div>
  );
}
