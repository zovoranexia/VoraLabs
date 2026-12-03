"use client";

import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { buttonVariants } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { HostingMegaMenu, HostingMobileMenu } from "./hosting-menu";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const NAV = [
  { key: "services", href: "/#services" },
  { key: "portfolio", href: "/portfolio" },
  { key: "process", href: "/#process" },
  { key: "estimator", href: "/estimator" },
  { key: "hosting", href: "/domains" },
  { key: "blog", href: "/blog" },
  { key: "faq", href: "/faq" },
] as const;

export function SiteHeader() {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-colors",
        scrolled || open ? "border-border bg-background/90 backdrop-blur-lg" : "border-transparent bg-background/60 backdrop-blur-sm",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-md focus:bg-brand focus:px-3 focus:py-2 focus:text-white">
        {tc("skipToContent")}
      </a>
      <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label={t("primary")} className="hidden items-center gap-1 xl:flex">
          {NAV.map((item) => {
            const active = !item.href.includes("#") && pathname.startsWith(item.href);
            if (item.key === "hosting") return <HostingMegaMenu key={item.key} active={active} />;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition hover:bg-surface-strong hover:text-brand",
                  active ? "text-brand" : "text-foreground/80",
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LocaleSwitcher />
          <ThemeToggle className="hidden sm:inline-flex" />
          <Link href="/booking" className={cn(buttonVariants({ variant: "primary", size: "sm" }), "hidden md:inline-flex")}>
            {t("bookConsultation")}
          </Link>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? tc("closeMenu") : tc("openMenu")}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-border bg-background xl:hidden">
          <nav aria-label={t("primary")} className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {NAV.map((item) =>
              item.key === "hosting" ? (
                <HostingMobileMenu key={item.key} />
              ) : (
                <Link key={item.key} href={item.href} className="rounded-xl px-4 py-3 text-base font-semibold hover:bg-surface-strong">
                  {t(item.key)}
                </Link>
              ),
            )}
            <div className="mt-2 flex items-center gap-3">
              <Link href="/booking" className={cn(buttonVariants({ variant: "primary" }), "flex-1")}>
                {t("bookConsultation")}
              </Link>
              <ThemeToggle className="sm:hidden" />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
