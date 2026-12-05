"use client";

import { Loader2, LockKeyhole, TriangleAlert } from "lucide-react";
import { startTransition, useActionState, useRef } from "react";
import { TurnstileWidget, type TurnstileHandle } from "@/components/security/turnstile";
import { initialState } from "@/lib/admin/forms";
import { loginAction } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const passwordRef = useRef<HTMLInputElement>(null);
  const cfRef = useRef<TurnstileHandle>(null);
  const input = "h-12 w-full rounded-xl border border-border bg-card px-4 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        // Keep the typed email after a failed attempt (React 19 would otherwise reset the whole form).
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(async () => {
          action(data);
          if (passwordRef.current) passwordRef.current.value = "";
          cfRef.current?.reset(); // the token is single-use: ask for a fresh one for the next attempt
        });
      }}
    >
      <input type="hidden" name="next" value={next} />
      {state.message && !state.ok && (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-semibold text-red-700">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {state.message}
        </p>
      )}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">
          Password
        </label>
        <input ref={passwordRef} id="password" name="password" type="password" autoComplete="current-password" required className={input} />
      </div>
      {/* Cloudflare Turnstile: posts the token as `turnstileToken`; verified in loginAction. English-only admin UI. */}
      <TurnstileWidget ref={cfRef} name="turnstileToken" onToken={() => undefined} action="admin-login" language="en" appearance="always" />
      <button type="submit" disabled={pending} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-bold text-white transition hover:bg-brand-strong disabled:opacity-60">
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LockKeyhole className="size-4" aria-hidden />}
        Sign in
      </button>
    </form>
  );
}
