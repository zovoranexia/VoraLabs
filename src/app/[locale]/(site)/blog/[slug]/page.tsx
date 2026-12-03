import { ChevronRight, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { BlogCard, categoryLabel } from "@/components/blog/blog-card";
import { MarkdownContent } from "@/components/blog/markdown-content";
import { ShareButtons } from "@/components/blog/share-buttons";
import { Container } from "@/components/ui/section";
import { SITE_NAME, SITE_URL } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { localeAlternates } from "@/lib/page-seo";
import { getBlogPost, getRelatedPosts } from "@/lib/data";
import { extractHeadings } from "@/lib/markdown";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const post = await getBlogPost(slug, locale);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: localeAlternates(`/blog/${slug}`, locale),
    openGraph: { type: "article", title: post.title, description: post.excerpt, publishedTime: post.publishedAt, modifiedTime: post.updatedAt, authors: [post.authorName], images: [post.coverImage] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const post = await getBlogPost(slug, locale);
  if (!post) notFound();

  const [t, tn, format, related] = await Promise.all([getTranslations("blog"), getTranslations("nav"), getFormatter(), getRelatedPosts(post.slug, post.category, locale)]);
  const headings = extractHeadings(post.content);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: `${SITE_URL}${post.coverImage}`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { "@type": "Person", name: post.authorName },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: `${SITE_URL}/${locale}/blog/${post.slug}`,
    keywords: post.tags.join(", "),
  };

  return (
    <article className="pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <Container className="pt-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-brand">
            {tn("home")}
          </Link>
          <ChevronRight className="size-4" aria-hidden />
          <Link href="/blog" className="hover:text-brand">
            {tn("blog")}
          </Link>
          <ChevronRight className="size-4" aria-hidden />
          <span aria-current="page" className="truncate font-semibold text-foreground">
            {post.title}
          </span>
        </nav>

        <header className="mx-auto mt-8 max-w-3xl text-center">
          <Link href={`/blog?category=${post.category}`} className="inline-block rounded-full bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand">
            {categoryLabel(t, post.category)}
          </Link>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">{post.title}</h1>
          <p className="mt-4 text-lg text-muted">{post.excerpt}</p>
          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-muted">
            <span className="font-semibold text-foreground">{t("by", { author: post.authorName })}</span>
            <time dateTime={post.publishedAt}>{t("publishedOn", { date: format.dateTime(new Date(post.publishedAt), { dateStyle: "long" }) })}</time>
            <span className="flex items-center gap-1">
              <Clock className="size-4" aria-hidden />
              {t("readingTime", { minutes: post.readingMinutes })}
            </span>
          </p>
        </header>

        <div className="relative mx-auto mt-10 aspect-[1200/630] max-w-5xl overflow-hidden rounded-3xl bg-surface-strong shadow-xl">
          <Image src={post.coverImage} alt="" fill unoptimized priority sizes="(min-width:1024px) 1024px, 100vw" className="object-cover" />
        </div>
      </Container>

      <Container className={cn("mt-14 grid gap-12", headings.length > 0 && "lg:grid-cols-[minmax(0,1fr)_280px]")}>
        <div className={cn("min-w-0", headings.length === 0 && "mx-auto max-w-3xl")}>
          <div className="max-w-3xl">
            <MarkdownContent source={post.content} />
          </div>
          {post.tags.length > 0 && (
            <ul className="mt-10 flex max-w-3xl flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-surface-strong px-3 py-1 text-xs font-semibold text-muted">
                  #{tag}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-10 max-w-3xl border-t border-border pt-8 lg:hidden">
            <ShareButtons title={post.title} />
          </div>
        </div>

        {headings.length > 0 && (
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <nav aria-label={t("tableOfContents")} className="rounded-2xl border border-border bg-card p-5">
              <p className="text-sm font-bold">{t("tableOfContents")}</p>
              <ol className="mt-3 space-y-2 text-sm">
                {headings.map((h) => (
                  <li key={h.id} className={cn(h.level === 3 && "pl-4")}>
                    <a href={`#${h.id}`} className="text-muted transition hover:text-brand">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="mt-6 hidden rounded-2xl border border-border bg-card p-5 lg:block">
              <ShareButtons title={post.title} />
            </div>
          </aside>
        )}
      </Container>

      {related.length > 0 && (
        <Container className="mt-24">
          <h2 className="text-2xl font-extrabold">{t("relatedPosts")}</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <BlogCard key={p.slug} post={p} />
            ))}
          </div>
        </Container>
      )}
    </article>
  );
}
