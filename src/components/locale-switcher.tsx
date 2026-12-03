"use client";

import { Check, ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { flagSrc, LANGUAGES, LOCALES, type Locale } from "@/i18n/languages";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Small rounded flag (SVG files live in /public/flags, MIT-licensed set from the flag-icons project). */
function Flag({ code, className }: { code: Locale; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={flagSrc(code)} alt="" width={32} height={24} loading="lazy" decoding="async" className={cn("h-6 w-8 shrink-0 rounded-md border border-border object-cover shadow-sm", className)} />
  );
}

/**
 * Navbar language switcher: flag + code button that opens a two-column grid of all languages
 * (flag + native name). Selecting one navigates to the same page under the new /[locale] prefix;
 * next-intl persists the choice in the NEXT_LOCALE cookie.
 */
export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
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
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t("language")}: ${current.nativeName}`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-3 text-sm font-semibold text-foreground transition hover:border-brand"
      >
        <Flag code={locale} className="h-[18px] w-6 rounded-[4px]" />
        <span>{current.badge}</span>
        <ChevronDown className={cn("size-4 text-muted transition", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t("language")}
          className="fixed inset-x-4 top-[4.75rem] z-50 grid max-h-[calc(100vh-6rem)] grid-cols-2 gap-1 overflow-y-auto rounded-3xl border border-border bg-card p-3 shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[30rem]"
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
                    "flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-[0.95rem] font-medium leading-tight transition",
                    selected ? "bg-navy font-bold text-white dark:bg-white dark:text-navy" : "text-foreground hover:bg-surface-strong",
                  )}
                >
                  <Flag code={code} />
                  <span className="min-w-0 flex-1">{lang.nativeName}</span>
                  {selected && <Check className="size-4 shrink-0" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
