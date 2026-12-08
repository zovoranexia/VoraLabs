"use client";

import { ArrowLeft, ExternalLink, KeyRound, Loader2, Monitor, Smartphone, Tablet, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { DemoLoginList } from "@/components/portfolio/demo-logins";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { DemoLogin } from "@/lib/content-types";
import { formatUsd } from "@/lib/currency";
import { trackDemo, trackDemoView } from "@/lib/demo-activity-client";
import { cn } from "@/lib/utils";

type Viewport = "desktop" | "tablet" | "mobile";

const VIEWPORTS: { key: Viewport; width: string; px: string; icon: LucideIcon }[] = [
  { key: "desktop", width: "100%", px: "100%", icon: Monitor },
  { key: "tablet", width: "768px", px: "768px", icon: Tablet },
  { key: "mobile", width: "375px", px: "375px", icon: Smartphone },
];

/** ThemeForest-style live preview: top bar + device-width switcher over the demo site in an iframe. */
export function PreviewViewer({
  slug,
  title,
  categoryName,
  priceUsd,
  demoUrl,
  demoLogins = [],
}: {
  slug: string;
  title: string;
  categoryName: string;
  priceUsd: number;
  demoUrl: string;
  demoLogins?: DemoLogin[];
}) {
  const t = useTranslations("preview");
  const tl = useTranslations("demoLogin");
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [loaded, setLoaded] = useState(false);
  const [loginsOpen, setLoginsOpen] = useState(false);
  const loginsRef = useRef<HTMLDivElement>(null);

  // Visitor log (see src/lib/demo-activity.ts): one "view" per demo per session window.
  useEffect(() => {
    trackDemoView(slug);
  }, [slug]);

  function chooseViewport(key: Viewport) {
    if (key === viewport) return;
    setViewport(key);
    trackDemo(slug, "viewport", key);
  }

  useEffect(() => {
    if (!loginsOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!loginsRef.current?.contains(e.target as Node)) setLoginsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLoginsOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [loginsOpen]);
  const current = VIEWPORTS.find((v) => v.key === viewport) ?? VIEWPORTS[0]!;
  const framed = viewport !== "desktop";

  return (
    <div className="flex h-dvh flex-col bg-slate-200 dark:bg-slate-950">
      <header className="relative z-20 flex flex-wrap items-center gap-x-4 gap-y-2 bg-navy px-3 py-2.5 text-white sm:px-5">
        <Link
          href={`/portfolio/${slug}`}
          className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
          aria-label={t("backToProject")}
          title={t("backToProject")}
        >
          <ArrowLeft className="size-4" aria-hidden />
          <span className="hidden md:inline">{t("backToProject")}</span>
        </Link>

        <div className="min-w-0 flex-1 basis-40">
          <h1 className="truncate text-sm font-bold sm:text-base">{title}</h1>
          <p className="truncate text-xs text-slate-400">
            {t("title")} · {categoryName}
          </p>
        </div>

        <div role="group" aria-label={t("viewports")} className="order-last flex w-full justify-center gap-1 rounded-full bg-white/10 p-1 sm:order-none sm:w-auto">
          {VIEWPORTS.map(({ key, px, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => chooseViewport(key)}
              aria-pressed={viewport === key}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold transition",
                viewport === key ? "bg-white text-navy shadow" : "text-slate-300 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="size-4" aria-hidden />
              <span>{t(key)}</span>
              <span className="hidden text-xs opacity-60 lg:inline">{px}</span>
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          {demoLogins.length > 0 && (
            <div ref={loginsRef} className="relative">
              <button
                type="button"
                aria-expanded={loginsOpen}
                aria-haspopup="dialog"
                onClick={() => {
                  if (!loginsOpen) trackDemo(slug, "show_logins");
                  setLoginsOpen((v) => !v);
                }}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-white/25 px-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <KeyRound className="size-4 text-sky-300" aria-hidden />
                <span className="hidden sm:inline">{tl("title")}</span>
              </button>
              {loginsOpen && (
                <div role="dialog" aria-label={tl("title")} className="absolute right-0 top-full z-30 mt-2 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-border bg-background p-4 text-foreground shadow-2xl">
                  <p className="mb-3 text-sm text-muted">{tl("hint")}</p>
                  <DemoLoginList logins={demoLogins} onCopy={(what) => trackDemo(slug, "copy_login", what)} />
                </div>
              )}
            </div>
          )}
          <span className="hidden text-sm font-extrabold text-sky-300 md:inline">{formatUsd(priceUsd)}</span>
          <Link href={`/quote?project=${slug}`} className={cn(buttonVariants({ variant: "primary", size: "sm" }))}>
            {t("requestSimilar")}
          </Link>
          <a
            href={demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackDemo(slug, "open_new_tab")}
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/25 text-white transition hover:bg-white/10"
            aria-label={t("openNewTab")}
            title={t("openNewTab")}
          >
            <ExternalLink className="size-4" aria-hidden />
          </a>
          <Link
            href={`/portfolio/${slug}`}
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/25 text-white transition hover:bg-white/10"
            aria-label={t("close")}
            title={t("close")}
          >
            <span aria-hidden className="text-lg leading-none">
              ×
            </span>
          </Link>
        </div>
      </header>

      <div className={cn("relative flex min-h-0 flex-1 justify-center overflow-auto", framed && "p-4 sm:p-8")}>
        {!loaded && (
          <div className="absolute inset-0 z-10 flex items-center justify-center gap-3 text-sm font-semibold text-muted" role="status">
            <Loader2 className="size-5 animate-spin" aria-hidden /> {t("loadingDemo")}
          </div>
        )}
        <div
          className={cn(
            "h-full max-w-full bg-white transition-[width] duration-300 ease-out",
            framed && "overflow-hidden rounded-2xl shadow-2xl ring-1 ring-black/10",
            viewport === "mobile" && "rounded-[2rem] border-[10px] border-slate-900",
          )}
          style={{ width: current.width }}
        >
          <iframe
            key={demoUrl}
            src={demoUrl}
            title={t("frameTitle", { project: title })}
            onLoad={() => setLoaded(true)}
            className="size-full border-0"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    </div>
  );
}
