"use client";

import { ChevronDown, Search, X } from "lucide-react";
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

  const filtersActive = category !== "all" || query.trim() !== "";
  const activeCategoryName = pills.find((p) => p.slug === category)?.name ?? category;
  const resetFilters = () => {
    setQuery("");
    selectCategory("all");
  };

  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-10">
      {/* ── Filters: a left panel from lg (search stays narrow, categories listed with their counts); above the results on smaller screens ── */}
      <aside aria-label={t("filters")} className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold">{t("filters")}</h2>
          {filtersActive && (
            <button type="button" onClick={resetFilters} className="text-sm font-bold text-brand hover:underline">
              {t("reset")}
            </button>
          )}
        </div>

        <label className="relative mt-4 block md:max-w-sm">
          <span className="sr-only">{t("searchLabel")}</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchLabel")}
            className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-9 text-sm outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label={t("clearFilters")} className="absolute right-2 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-surface-strong">
              <X className="size-4" aria-hidden />
            </button>
          )}
        </label>

        <div className="mt-5 border-t border-border pt-5">
          <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-muted lg:px-4">{t("industry")}</p>
          {/* Phones/tablets: one swipeable row of pills that fades out at the edge. lg and up: a vertical list, name left and count right. */}
          <div
            role="group"
            aria-label={t("filterLabel")}
            className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [mask-image:linear-gradient(to_right,#000_calc(100%-1.75rem),transparent)] [scrollbar-width:none] after:block after:w-6 after:shrink-0 after:content-[''] lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0 lg:[mask-image:none] lg:after:hidden"
          >
            {pills.map((p) => {
              const active = category === p.slug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectCategory(p.slug)}
                  className={cn(
                    "flex h-10 shrink-0 items-center justify-between gap-3 rounded-full px-4 text-sm font-semibold transition lg:w-full lg:text-left",
                    active
                      ? "bg-brand text-white shadow-md shadow-sky-500/25"
                      : "border border-border bg-card text-foreground/80 hover:border-brand hover:text-brand lg:border-transparent lg:bg-transparent lg:hover:bg-surface-strong lg:hover:text-foreground",
                  )}
                >
                  <span className="whitespace-nowrap">{p.name}</span>
                  <span className={cn("text-xs font-semibold tabular-nums", active ? "text-white/80" : "text-muted")}>{p.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* ── Results ── */}
      <div className="mt-8 min-w-0 lg:mt-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-3 border-b border-border pb-4">
          <p className="text-base font-extrabold" role="status" aria-live="polite">
            {t("results", { count: visible.length })}
          </p>
          {category !== "all" && (
            <button
              type="button"
              onClick={() => selectCategory("all")}
              aria-label={`${t("clearFilters")}: ${activeCategoryName}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card pl-3.5 pr-2.5 text-sm font-semibold transition hover:border-brand"
            >
              {activeCategoryName}
              <X className="size-3.5 text-muted" aria-hidden />
            </button>
          )}
          {query.trim() !== "" && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={`${t("clearFilters")}: ${query.trim()}`}
              className="inline-flex h-9 max-w-[16rem] items-center gap-1.5 rounded-full border border-border bg-card pl-3.5 pr-2.5 text-sm font-semibold transition hover:border-brand"
            >
              <span className="truncate">“{query.trim()}”</span>
              <X className="size-3.5 shrink-0 text-muted" aria-hidden />
            </button>
          )}

          <label className="ml-auto flex items-center gap-2 text-sm font-medium text-muted">
            <span className="whitespace-nowrap">{t("sortLabel")}</span>
            <span className="relative block">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-10 appearance-none rounded-full border border-border bg-card pl-4 pr-10 text-sm font-semibold text-foreground outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
              >
                <option value="featured">{t("sort.featured")}</option>
                <option value="newest">{t("sort.newest")}</option>
                <option value="priceAsc">{t("sort.priceAsc")}</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            </span>
          </label>
        </div>

        {visible.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((p, i) => (
              <ProjectCard key={p.id} project={p} priority={i < 3} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-dashed border-border bg-surface p-12 text-center">
            <p className="text-muted">{t("empty")}</p>
            <button type="button" onClick={resetFilters} className="mt-4 text-sm font-semibold text-brand hover:underline">
              {t("clearFilters")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
