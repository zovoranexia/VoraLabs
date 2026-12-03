"use client";

import { BadgeCheck, ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { Link } from "@/i18n/navigation";
import type { TestimonialData } from "@/lib/data";
import { cn } from "@/lib/utils";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

const TONES = ["from-sky-500 to-blue-700", "from-orange-400 to-rose-600", "from-emerald-500 to-teal-700", "from-violet-500 to-indigo-700", "from-amber-400 to-orange-600", "from-pink-500 to-fuchsia-700"];

/** Scroll-snap carousel of verified reviews (1 / 2 / 3 per view). Keyboard- and touch-friendly, no auto-advance. */
export function TestimonialsCarousel({ items }: { items: TestimonialData[] }) {
  const t = useTranslations("testimonials");
  const trackRef = useRef<HTMLUListElement>(null);

  const scroll = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div className="mb-6 flex justify-end gap-2">
        <button type="button" onClick={() => scroll(-1)} aria-label={t("previous")} className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card transition hover:border-brand hover:text-brand">
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <button type="button" onClick={() => scroll(1)} aria-label={t("next")} className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card transition hover:border-brand hover:text-brand">
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>

      <ul ref={trackRef} tabIndex={0} aria-label={t("title")} className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden">
        {items.map((r, i) => (
          <li key={r.id} className="w-[88%] shrink-0 snap-start sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.84rem)]">
            <figure className="relative flex h-full flex-col rounded-3xl border border-border bg-card p-7 shadow-sm">
              <Quote className="absolute right-6 top-6 size-9 text-brand/15" aria-hidden />
              <div className="flex gap-0.5" role="img" aria-label={t("rating", { rating: r.rating })}>
                {Array.from({ length: 5 }, (_, n) => (
                  <Star key={n} className={cn("size-5", n < r.rating ? "fill-amber-400 text-amber-400" : "text-border")} aria-hidden />
                ))}
              </div>
              <blockquote className="mt-5 flex-1 text-base leading-relaxed text-foreground/90">“{r.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                {r.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.avatarUrl} alt="" width={48} height={48} className="size-12 rounded-full object-cover" loading="lazy" />
                ) : (
                  <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-extrabold text-white", TONES[i % TONES.length])} aria-hidden>
                    {initials(r.authorName)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-bold">
                    <span className="truncate">{r.authorName}</span>
                    {r.verified && <BadgeCheck className="size-4 shrink-0 text-brand" aria-label={t("verified")} />}
                  </p>
                  <p className="truncate text-sm text-muted">
                    {r.jobTitle} · {r.company}
                  </p>
                  {r.project && (
                    <Link href={`/portfolio/${r.project.slug}`} className="mt-0.5 block truncate text-xs font-semibold text-brand hover:underline">
                      {t("project", { name: r.project.title })}
                    </Link>
                  )}
                </div>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
