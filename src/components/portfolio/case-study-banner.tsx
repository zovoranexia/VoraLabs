"use client";

import { ChevronLeft, ChevronRight, ExternalLink, Images, X } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Large interactive preview banner (browser frame + phone) with the prominent DEMO / Screenshots buttons.
 * "Screenshots" opens a keyboard-accessible lightbox.
 */
export function CaseStudyBanner({
  slug,
  title,
  desktopImage,
  mobileImage,
  screenshots,
}: {
  slug: string;
  title: string;
  desktopImage: string;
  mobileImage: string | null;
  screenshots: string[];
}) {
  const t = useTranslations("caseStudy");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const images = screenshots.length > 0 ? screenshots : [desktopImage];

  const step = useCallback((dir: 1 | -1) => setIndex((i) => (i + dir + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const trigger = triggerRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open, step]);

  const isMobileShot = (src: string) => src.endsWith("mobile.svg");

  return (
    <div>
      <div className="relative rounded-3xl bg-gradient-to-br from-sky-100 via-slate-100 to-orange-100 p-4 sm:p-8 dark:from-sky-950 dark:via-slate-900 dark:to-orange-950">
        <div className="overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black/10">
          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-2.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-red-400" />
            <span className="size-2.5 rounded-full bg-amber-400" />
            <span className="size-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="relative aspect-[16/10]">
            <Image src={desktopImage} alt={title} fill unoptimized priority sizes="(min-width:1024px) 760px, 100vw" className="object-cover object-top" />
          </div>
        </div>
        {mobileImage && (
          <div className="absolute -bottom-6 right-4 w-[22%] min-w-[84px] max-w-[170px] sm:right-10">
            <div className="relative aspect-[390/844] overflow-hidden rounded-[1.4rem] shadow-2xl ring-1 ring-black/20">
              <Image src={mobileImage} alt="" fill unoptimized sizes="170px" className="object-cover" />
            </div>
          </div>
        )}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Link href={`/portfolio/${slug}/preview`} className={cn(buttonVariants({ variant: "brand", size: "lg" }), "px-10 font-extrabold tracking-wide")}>
          <ExternalLink className="size-5" aria-hidden />
          {t("demo")}
        </Link>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => {
            setIndex(0);
            setOpen(true);
          }}
          className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
        >
          <Images className="size-5" aria-hidden />
          {t("screenshots")}
          <span className="text-xs text-muted">({images.length})</span>
        </button>
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={t("screenshots")} className="fixed inset-0 z-[60] flex flex-col bg-slate-950/95 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="flex items-center justify-between px-4 py-3 text-white sm:px-6" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm font-semibold">
              {title} · {index + 1}/{images.length}
            </p>
            <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label={tc("close")} className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-6 sm:px-16" onClick={(e) => e.stopPropagation()}>
            {images.length > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label={tc("back")} className="absolute left-2 z-10 inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-4">
                  <ChevronLeft className="size-6" aria-hidden />
                </button>
                <button type="button" onClick={() => step(1)} aria-label={tc("next")} className="absolute right-2 z-10 inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-4">
                  <ChevronRight className="size-6" aria-hidden />
                </button>
              </>
            )}
            <div className={cn("relative h-full max-h-[80vh] w-full", isMobileShot(images[index] ?? "") ? "max-w-[380px]" : "max-w-5xl")}>
              <Image src={images[index] ?? desktopImage} alt={`${title} ${index + 1}`} fill unoptimized sizes="100vw" className="rounded-xl object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
