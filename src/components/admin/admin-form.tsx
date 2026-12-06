"use client";

import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { createContext, startTransition, useActionState, useContext, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { initialState, type ActionState } from "@/lib/admin/forms";
import { cn } from "@/lib/utils";

const ErrorsContext = createContext<Record<string, string>>({});

/** Field-level server errors for the surrounding <AdminForm>. */
export const useFieldError = (name: string) => useContext(ErrorsContext)[name];

export function SubmitButton({ children, className, variant = "primary" }: { children: ReactNode; className?: string; variant?: "primary" | "danger" | "neutral" }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition disabled:opacity-60",
        variant === "primary" && "bg-brand text-white hover:bg-brand-strong",
        variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
        variant === "neutral" && "border border-border bg-card hover:border-brand",
        className,
      )}
    >
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/**
 * Wraps a server action with pending state, a result banner and field errors.
 * `action` is any `(prev, formData) => Promise<ActionState>` server action.
 */
export function AdminForm({
  action,
  children,
  submitLabel = "Save changes",
  footer,
  className,
  resetOnSuccess = false,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  children: ReactNode;
  submitLabel?: string;
  footer?: ReactNode;
  className?: string;
  /** Clear the fields after a successful save (e.g. password forms). Edit forms keep their values. */
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  // React 19 resets uncontrolled forms after every action, which would wipe what the editor typed whenever
  // validation fails. Submitting through a transition keeps the values; we only reset on request.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  };
  useEffect(() => {
    if (resetOnSuccess && state.ok) formRef.current?.reset();
  }, [resetOnSuccess, state]);

  return (
    <ErrorsContext.Provider value={state.errors ?? {}}>
      {/* method="post": a submit before hydration must never put field values (passwords, 2FA codes) into the URL */}
      <form ref={formRef} method="post" onSubmit={onSubmit} className={cn("space-y-8", className)}>
        {state.message && (
          <div
            role={state.ok ? "status" : "alert"}
            className={cn(
              "flex items-start gap-3 rounded-xl border p-4 text-sm font-semibold",
              state.ok ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700" : "border-red-500/30 bg-red-500/10 text-red-700",
            )}
          >
            {state.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden /> : <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />}
            <span>
              {state.message}
              {!state.ok && state.errors && Object.keys(state.errors).length > 0 && (
                <ul className="mt-1 list-disc pl-5 font-normal">
                  {Object.entries(state.errors).map(([k, v]) => (
                    <li key={k}>
                      <code className="text-xs">{k}</code>: {v}
                    </li>
                  ))}
                </ul>
              )}
            </span>
          </div>
        )}
        {children}
        <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-border bg-background/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6">
          <button type="submit" disabled={pending} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-white transition hover:bg-brand-strong disabled:opacity-60">
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {pending ? "Saving…" : submitLabel}
          </button>
          {footer}
        </div>
      </form>
    </ErrorsContext.Provider>
  );
}
