"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { LANGUAGES, LOCALES, type Locale } from "@/i18n/languages";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Navbar language switcher (flag + code). Selecting a language navigates to the same page under the
 * new /[locale] prefix; next-intl persists the choice in the NEXT_LOCALE cookie.
 */
export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = LANGUAGES[locale];

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t("language")}: ${current.nativeName}`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-3 text-sm font-semibold text-foreground transition hover:border-brand"
      >
        <Globe className="size-4 text-muted" aria-hidden />
        <span aria-hidden>{current.flag}</span>
        <span>{current.badge}</span>
        <ChevronDown className={cn("size-4 text-muted transition", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t("language")}
          className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-card p-1 shadow-xl"
        >
          {LOCALES.map((code) => {
            const lang = LANGUAGES[code];
            const selected = code === locale;
            return (
              <li key={code} role="option" aria-selected={selected}>
                <button
                  type="button"
                  disabled={pending}
                  lang={lang.htmlLang}
                  onClick={() => {
                    setOpen(false);
                    startTransition(() => router.replace(pathname, { locale: code }));
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-strong",
                    selected && "bg-surface-strong font-semibold",
                  )}
                >
                  <span aria-hidden>{lang.flag}</span>
                  <span className="flex-1">{lang.nativeName}</span>
                  <span className="text-xs text-muted">{lang.badge}</span>
                  {selected && <Check className="size-4 text-brand" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
