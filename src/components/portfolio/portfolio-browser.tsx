"use client";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import type { CategoryData, ProjectCardData } from "@/lib/data";
import { cn } from "@/lib/utils";
import { ProjectCard } from "./project-card";

type SortKey = "newest" | "featured" | "priceAsc";

/** Instant client-side category filter, keyword search and sorting over the published projects. */
export function PortfolioBrowser({
  projects,
  categories,
  initialCategory = "all",
}: {
  projects: ProjectCardData[];
  categories: CategoryData[];
  initialCategory?: string;
}) {
  const t = useTranslations("portfolio");
  const [category, setCategory] = useState(categories.some((c) => c.slug === initialCategory) ? initialCategory : "all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of projects) map.set(p.categorySlug, (map.get(p.categorySlug) ?? 0) + 1);
    return map;
  }, [projects]);

  const visible = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = projects.filter((p) => {
      if (category !== "all" && p.categorySlug !== category) return false;
      if (tokens.length === 0) return true;
      const haystack = [p.title, p.summary, p.categoryName, ...p.techStack, ...p.tags].join(" ").toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    });
    const sorted = [...filtered];
    if (sort === "newest") sorted.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    else if (sort === "priceAsc") sorted.sort((a, b) => a.priceUsd - b.priceUsd);
    else sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    return sorted;
  }, [projects, category, query, sort]);

  const selectCategory = (slug: string) => {
    setCategory(slug);
    // Keep the filter shareable without triggering a navigation.
    const url = new URL(window.location.href);
    if (slug === "all") url.searchParams.delete("cat");
    else url.searchParams.set("cat", slug);
    window.history.replaceState(null, "", url);
  };

  // Categories without any published project are hidden (unless one is already selected via ?cat=).
  const pills = [
    { slug: "all", name: t("categories.all"), count: projects.length },
    ...categories.map((c) => ({ slug: c.slug, name: c.name, count: counts.get(c.slug) ?? 0 })).filter((c) => c.count > 0 || c.slug === category),
  ];

  return (
    <div>
      {/* filter bar */}
      <div className="sticky top-[4.5rem] z-30 -mx-4 border-b border-border bg-background/90 px-4 py-4 backdrop-blur-lg sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-2xl lg:border lg:px-5">
        {/* Two tidy rows: the category pills get the full width (all seven fit on one line from ~1100px), search and sort sit below. */}
        <div className="flex flex-col gap-4">
          {/* Phones: one swipeable row. md and up: every pill is visible (wraps onto a second line if more categories are added),
              nothing hides behind a scroll area. */}
          <div role="group" aria-label={t("filterLabel")} className="-mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 pb-1 [mask-image:linear-gradient(to_right,#000_calc(100%-1.75rem),transparent)] [scrollbar-width:none] after:block after:w-6 after:shrink-0 after:content-[''] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0 md:[mask-image:none] md:after:hidden">
            {pills.map((p) => (
              <button
                key={p.slug}
                type="button"
                aria-pressed={category === p.slug}
                onClick={() => selectCategory(p.slug)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition",
                  category === p.slug ? "border-brand bg-brand text-white shadow-md shadow-sky-500/25" : "border-border bg-card text-foreground/80 hover:border-brand hover:text-brand",
                )}
              >
                {p.name} <span className={cn("ml-1 text-xs", category === p.slug ? "text-white/80" : "text-muted")}>{p.count}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block sm:w-72 lg:w-96">
              <span className="sr-only">{t("searchLabel")}</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="h-11 w-full rounded-full border border-border bg-card pl-10 pr-10 text-sm outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label={t("clearFilters")} className="absolute right-2.5 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-surface-strong">
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-muted">
              <span className="whitespace-nowrap">{t("sortLabel")}</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-11 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground outline-none focus:border-brand"
              >
                <option value="featured">{t("sort.featured")}</option>
                <option value="newest">{t("sort.newest")}</option>
                <option value="priceAsc">{t("sort.priceAsc")}</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <p className="mt-6 text-sm font-medium text-muted" role="status" aria-live="polite">
        {t("results", { count: visible.length })}
      </p>

      {visible.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p, i) => (
            <ProjectCard key={p.id} project={p} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-border bg-surface p-12 text-center">
          <p className="text-muted">{t("empty")}</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              selectCategory("all");
            }}
            className="mt-4 text-sm font-semibold text-brand hover:underline"
          >
            {t("clearFilters")}
          </button>
        </div>
      )}
    </div>
  );
}
