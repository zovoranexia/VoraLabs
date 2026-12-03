"use client";

import { ArrowUpRight, ChevronDown, ChevronRight, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { CATEGORY_ICONS, PRODUCT_ICONS } from "@/components/domains/icons";
import { DOMAIN_PRODUCTS, type DomainProductKey, MENU_CATEGORIES, type MenuCategoryKey, domainsStoreUrl } from "@/config/domains";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const DOMAIN_PATHS = Object.fromEntries(DOMAIN_PRODUCTS.map((p) => [p.key, p.path])) as Record<DomainProductKey, string>;

/**
 * Desktop mega menu: categories on the left, the products of the hovered/selected category on the right
 * (same pattern as the VoraZone "Categories" menu). Opens on mouse hover, click, tap or keyboard.
 */
export function HostingMegaMenu({ active }: { active: boolean }) {
  const t = useTranslations("domains");
  const nav = useTranslations("nav");
  const pathname = usePathname();
  const panelId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<MenuCategoryKey>(MENU_CATEGORIES[0].key);

  /** True once the menu was opened by a click/tap/key (so a second click closes it). Hover-opened menus stay open on click. */
  const pinned = useRef(false);

  const openByHover = () => {
    clearTimeout(timer.current);
    setOpen(true);
  };
  const closeSoon = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      pinned.current = false;
      setOpen(false);
    }, 150);
  };
  const toggleByClick = () => {
    clearTimeout(timer.current);
    if (open && pinned.current) {
      pinned.current = false;
      setOpen(false);
    } else {
      pinned.current = true;
      setOpen(true);
    }
  };

  useEffect(() => {
    pinned.current = false;
    setOpen(false);
  }, [pathname]);
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) {
        pinned.current = false;
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        pinned.current = false;
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const current = MENU_CATEGORIES.find((c) => c.key === category) ?? MENU_CATEGORIES[0];

  return (
    <div
      ref={wrapperRef}
      className="flex h-18 items-center"
      onPointerEnter={(e) => e.pointerType === "mouse" && openByHover()}
      onPointerLeave={(e) => e.pointerType === "mouse" && closeSoon()}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggleByClick}
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition hover:bg-surface-strong hover:text-brand",
          active || open ? "text-brand" : "text-foreground/80",
        )}
      >
        {nav("hosting")}
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div id={panelId} className="absolute inset-x-0 top-full px-4 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,20rem)_minmax(0,1fr)] gap-6 rounded-b-3xl border border-t-0 border-border bg-background p-4 shadow-2xl">
            <ul className="space-y-1.5">
              {MENU_CATEGORIES.map((c) => {
                const Icon = CATEGORY_ICONS[c.key];
                const selected = c.key === category;
                return (
                  <li key={c.key}>
                    <button
                      type="button"
                      aria-current={selected ? "true" : undefined}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setCategory(c.key)}
                      onFocus={() => setCategory(c.key)}
                      onClick={() => setCategory(c.key)}
                      className={cn(
                        "flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left transition",
                        selected ? "bg-surface-strong" : "hover:bg-surface",
                      )}
                    >
                      <span className={cn("inline-flex size-11 shrink-0 items-center justify-center rounded-xl", selected ? "bg-brand text-white" : "bg-surface-strong text-brand")}>
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-bold">{t(`menu.${c.key}.title`)}</span>
                        <span className="block text-sm text-muted">{t(`menu.${c.key}.text`)}</span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="flex min-w-0 flex-col">
              <p className="px-1 pb-3 text-xl font-extrabold">{t(`menu.${current.key}.title`)}</p>
              <ul className="grid flex-1 content-start gap-3 sm:grid-cols-2">
                {current.products.map((key) => {
                  const Icon = PRODUCT_ICONS[key];
                  const path = DOMAIN_PATHS[key];
                  return (
                    <li key={key}>
                      <a
                        href={domainsStoreUrl(path)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpen(false)}
                        className="group flex h-full items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-brand hover:shadow-md"
                      >
                        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-strong text-brand">
                          <Icon className="size-5" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-bold">{t(`products.${key}.name`)}</span>
                          <span className="block text-xs text-muted">{t(`products.${key}.text`)}</span>
                        </span>
                        <ArrowUpRight className="size-4 shrink-0 text-muted transition group-hover:text-brand" aria-hidden />
                        <span className="sr-only">{t("opensNewTab")}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <Link href="/domains" onClick={() => setOpen(false)} className="text-sm font-bold text-brand hover:underline">
                  {t("teaserExplore")} →
                </Link>
                <a
                  href={domainsStoreUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-foreground/80 hover:text-brand"
                >
                  <Search className="size-4" aria-hidden />
                  {t("searchCta")}
                  <span className="sr-only">{t("opensNewTab")}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Mobile / tablet: the same structure as an accordion inside the slide-down menu. */
export function HostingMobileMenu() {
  const t = useTranslations("domains");
  const nav = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-base font-semibold hover:bg-surface-strong"
      >
        {nav("hosting")}
        <ChevronDown className={cn("size-5 transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div id={panelId} className="mb-2 ml-4 space-y-4 border-l border-border py-2 pl-3">
          {MENU_CATEGORIES.map((c) => (
            <div key={c.key}>
              <p className="px-3 pb-1 text-xs font-bold uppercase tracking-wider text-muted">{t(`menu.${c.key}.title`)}</p>
              <ul>
                {c.products.map((key) => {
                  const Icon = PRODUCT_ICONS[key];
                  return (
                    <li key={key}>
                      <a
                        href={domainsStoreUrl(DOMAIN_PATHS[key])}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-surface-strong"
                      >
                        <Icon className="size-4 text-brand" aria-hidden />
                        {t(`products.${key}.name`)}
                        <span className="sr-only">{t("opensNewTab")}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <Link href="/domains" className="block px-3 text-sm font-bold text-brand">
            {t("teaserExplore")} →
          </Link>
        </div>
      )}
    </div>
  );
}
