"use client";

import { Info, KeyRound, Loader2, Lock, LockKeyhole, Mail, TriangleAlert } from "lucide-react";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { TurnstileWidget, type TurnstileHandle } from "@/components/security/turnstile";
import { initialState } from "@/lib/admin/forms";
import { loginAction } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const passwordRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const cfRef = useRef<TurnstileHandle>(null);
  // Accounts with two-factor on answer the first submit with "code required"; the field then stays until the sign-in works.
  const [showCode, setShowCode] = useState(false);
  const asksForCode = state.errors?.totp === "required";
  const label = "mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600";
  const input = "h-11 w-full rounded-xl border border-border bg-white pl-11 pr-4 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

  useEffect(() => {
    if (!state.message || state.ok) return;
    if (state.errors?.totp) {
      // Right password, code needed (or wrong): keep the password so only the code has to be typed again.
      setShowCode(true);
      if (state.errors.totp === "invalid" && codeRef.current) codeRef.current.value = "";
      codeRef.current?.focus();
    } else {
      // Any other failure: back to a clean password field (the typed e-mail stays).
      setShowCode(false);
      if (passwordRef.current) passwordRef.current.value = "";
    }
  }, [state]);

  return (
    <form
      method="post" // never GET: if the form is sent before the page has hydrated, the password must not end up in the URL
      className="space-y-5"
      onSubmit={(e) => {
        // Keep the typed values after a failed attempt (React 19 would otherwise reset the whole form).
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(async () => {
          action(data);
          cfRef.current?.reset(); // the token is single-use: ask for a fresh one for the next attempt
        });
      }}
    >
      <input type="hidden" name="next" value={next} />
      {state.message && !state.ok && (
        <p
          role="alert"
          className={
            asksForCode
              ? "flex items-start gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 text-sm font-semibold text-sky-800"
              : "flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-semibold text-red-700"
          }
        >
          {asksForCode ? <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> : <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />} {state.message}
        </p>
      )}
      <div>
        <label htmlFor="email" className={label}>
          Email
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input id="email" name="email" type="email" autoComplete="username" required className={input} />
        </div>
      </div>
      <div>
        <label htmlFor="password" className={label}>
          Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input ref={passwordRef} id="password" name="password" type="password" autoComplete="current-password" required className={input} />
        </div>
      </div>
      {showCode && (
        <div>
          <label htmlFor="totp" className={label}>
            Authentication code
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              ref={codeRef}
              id="totp"
              name="totp"
              type="text"
              inputMode="text"
              autoComplete="one-time-code"
              spellCheck={false}
              autoCapitalize="characters"
              maxLength={24}
              placeholder="6-digit code or recovery code"
              required
              autoFocus
              className={input}
            />
          </div>
        </div>
      )}
      {/* Cloudflare Turnstile: posts the token as `turnstileToken`; verified in authorize(). English-only admin UI. */}
      <TurnstileWidget ref={cfRef} name="turnstileToken" onToken={() => undefined} action="admin-login" language="en" appearance="always" />
      <button type="submit" disabled={pending} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-sm font-bold text-white shadow-lg shadow-sky-500/25 transition hover:bg-brand-strong disabled:opacity-60">
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LockKeyhole className="size-4" aria-hidden />}
        {showCode ? "Verify and sign in" : "Sign in"}
      </button>
    </form>
  );
}
