import { Clock } from "lucide-react";
import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { BlogCardData } from "@/lib/data";

export function BlogCard({ post, priority = false }: { post: BlogCardData; priority?: boolean }) {
  const t = useTranslations("blog");
  const format = useFormatter();

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[1200/630] overflow-hidden bg-surface-strong" tabIndex={-1} aria-hidden>
        <Image src={post.coverImage} alt="" fill unoptimized priority={priority} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-brand">{categoryLabel(t, post.category)}</p>
        <h3 className="mt-2 text-lg font-extrabold leading-snug">
          <Link href={`/blog/${post.slug}`} className="hover:text-brand">
            {post.title}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-3 flex-1 text-sm text-muted">{post.excerpt}</p>
        <p className="mt-5 flex items-center gap-3 text-xs text-muted">
          <time dateTime={post.publishedAt}>{format.dateTime(new Date(post.publishedAt), { dateStyle: "medium" })}</time>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden />
            {t("readingTime", { minutes: post.readingMinutes })}
          </span>
        </p>
      </div>
    </article>
  );
}

const CATEGORY_KEYS = ["web-design", "seo", "tech-insights", "digital-transformation"] as const;
type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const isBlogCategory = (v: string): v is CategoryKey => (CATEGORY_KEYS as readonly string[]).includes(v);
export const BLOG_CATEGORIES = CATEGORY_KEYS;

export function categoryLabel(t: (key: `categories.${CategoryKey}`) => string, category: string): string {
  return isBlogCategory(category) ? t(`categories.${category}`) : category;
}
