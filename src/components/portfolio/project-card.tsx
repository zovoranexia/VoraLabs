"use client";

import { Bookmark, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { ProjectCardData } from "@/lib/data";
import { formatUsd } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { useBookmarks } from "./use-bookmarks";

export function ProjectCard({ project, priority = false }: { project: ProjectCardData; priority?: boolean }) {
  const t = useTranslations("portfolio");
  const { isSaved, toggle } = useBookmarks();
  const saved = isSaved(project.slug);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/portfolio/${project.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-surface-strong" tabIndex={-1} aria-hidden>
        <Image
          src={project.previewImage}
          alt=""
          fill
          unoptimized
          priority={priority}
          sizes="(min-width:1280px) 25vw, (min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
          className="object-cover object-top transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-navy/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{project.categoryName}</span>
        {project.featured && <span className="absolute right-3 top-3 rounded-full bg-cta px-3 py-1 text-xs font-bold text-white">★</span>}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="text-base font-bold leading-snug text-foreground">
            <Link href={`/portfolio/${project.slug}`} className="hover:text-brand">
              {project.title}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted">{project.summary}</p>
        </div>

        <ul className="flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 3).map((tech) => (
            <li key={tech} className="rounded-md bg-surface-strong px-2 py-0.5 text-xs font-medium text-muted">
              {tech}
            </li>
          ))}
          {project.techStack.length > 3 && <li className="rounded-md bg-surface-strong px-2 py-0.5 text-xs font-medium text-muted">+{project.techStack.length - 3}</li>}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted">{t("referencePrice")}</p>
            <p className="text-xl font-extrabold text-foreground">{formatUsd(project.priceUsd)}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggle(project.slug)}
              aria-pressed={saved}
              aria-label={saved ? t("bookmarked") : t("bookmark")}
              title={saved ? t("bookmarked") : t("bookmark")}
              className={cn("inline-flex size-9 items-center justify-center rounded-full border border-border transition hover:border-brand", saved ? "bg-brand/10 text-brand" : "text-muted")}
            >
              <Bookmark className={cn("size-4", saved && "fill-current")} aria-hidden />
            </button>
            <Link
              href={`/quote?project=${project.slug}`}
              aria-label={t("inquire")}
              title={t("inquire")}
              className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted transition hover:border-brand hover:text-brand"
            >
              <MessageCircle className="size-4" aria-hidden />
            </Link>
            <Link href={`/portfolio/${project.slug}/preview`} className={cn(buttonVariants({ variant: "primary", size: "sm" }), "px-4 font-bold tracking-wide")}>
              {t("demo")}
            </Link>
          </div>
        </div>
        <Link href={`/portfolio/${project.slug}`} className="text-sm font-semibold text-brand hover:underline">
          {t("caseStudy")} →
        </Link>
      </div>
    </article>
  );
}
