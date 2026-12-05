"use client";

import { useLocale } from "next-intl";
import { useTheme } from "next-themes";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Public site key (baked in at build time). Empty → Turnstile is off and the widget renders nothing. */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
export const turnstileConfigured = TURNSTILE_SITE_KEY !== "";

interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let scriptPromise: Promise<void> | null = null;

/** Load Cloudflare's script once per page. */
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null; // allow a retry on the next mount
      reject(new Error("Turnstile script failed to load"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/** Our locale → Turnstile language code; languages Turnstile lacks (tet, my, km, lo) fall back to the browser language. */
const TURNSTILE_LANGUAGE: Record<string, string> = { en: "en", id: "id", ms: "ms", fil: "tl-ph", vi: "vi", th: "th", zh: "zh-cn", ko: "ko", pt: "pt-br" };

export interface TurnstileHandle {
  /** Ask for a fresh token — tokens are single-use, so call this after every submit attempt. */
  reset: () => void;
}

interface TurnstileProps {
  /** Receives the token when the check passes, and `null` when it expires, errors or is reset. */
  onToken: (token: string | null) => void;
  /** "interaction-only" (default) is invisible unless Cloudflare needs the visitor to do something. */
  appearance?: "always" | "execute" | "interaction-only";
  size?: "normal" | "flexible" | "compact";
  /** Label shown in Cloudflare analytics (e.g. "quote"). */
  action?: string;
  /** When set, also renders <input type="hidden" name={name}> so a plain <form> (server action) posts the token. */
  name?: string;
  /** Widget colour scheme. */
  theme?: "light" | "dark" | "auto";
  /** Turnstile language code ("auto" = browser language). */
  language?: string;
  className?: string;
}

/**
 * Cloudflare Turnstile widget (explicit rendering). Renders nothing when no site key is configured.
 * It does not depend on any provider, so it also works on pages outside the public layout (the admin login).
 * Public pages should use <SiteTurnstile>, which adds the visitor's language and the site theme.
 */
export const TurnstileWidget = forwardRef<TurnstileHandle, TurnstileProps>(function TurnstileWidget(
  { onToken, appearance = "interaction-only", size = "flexible", action, name, theme = "light", language = "auto", className },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const onTokenRef = useRef(onToken);
  const [token, setToken] = useState("");

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  const publish = (value: string | null) => {
    setToken(value ?? "");
    onTokenRef.current(value);
  };

  useImperativeHandle(ref, () => ({
    reset() {
      publish(null);
      if (widgetIdRef.current && window.turnstile) window.turnstile.reset(widgetIdRef.current);
    },
  }));

  useEffect(() => {
    if (!turnstileConfigured) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return;
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme,
          appearance,
          size,
          language,
          ...(action ? { action } : {}),
          callback: (value: string) => publish(value),
          "expired-callback": () => publish(null),
          "error-callback": () => publish(null),
        });
      })
      .catch(() => publish(null));
    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) window.turnstile.remove(widgetIdRef.current);
      widgetIdRef.current = undefined;
      publish(null);
    };
    // `publish` only touches refs and state setters; the options below are what must re-render the widget.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, appearance, size, language, action]);

  if (!turnstileConfigured) return null;
  return (
    <>
      <div ref={containerRef} className={cn("min-h-0", className)} />
      {name && <input type="hidden" name={name} value={token} readOnly />}
    </>
  );
});

/** Turnstile for the public site: follows the visitor's language and the light/dark theme. */
export const SiteTurnstile = forwardRef<TurnstileHandle, Omit<TurnstileProps, "theme" | "language">>(function SiteTurnstile(props, ref) {
  const locale = useLocale();
  const { resolvedTheme } = useTheme();
  return <TurnstileWidget ref={ref} {...props} theme={resolvedTheme === "dark" ? "dark" : "light"} language={TURNSTILE_LANGUAGE[locale] ?? "auto"} />;
});
