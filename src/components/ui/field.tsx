import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "h-12 w-full rounded-xl border border-border bg-card px-4 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/20 aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/20 disabled:opacity-60";
export const textareaClass = cn(inputClass, "h-auto min-h-32 py-3 leading-relaxed");

/** Label + control + error/hint, wired for accessibility via `htmlFor`/`id` and `aria-describedby` on the control. */
export function Field({
  id,
  label,
  error,
  hint,
  required,
  optionalLabel,
  requiredLabel,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  optionalLabel?: string;
  requiredLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-semibold">
        <span>
          {label}
          {required && (
            <span className="ml-0.5 text-red-500" aria-hidden>
              *
            </span>
          )}
          {required && requiredLabel && <span className="sr-only"> ({requiredLabel})</span>}
        </span>
        {!required && optionalLabel && <span className="text-xs font-normal text-muted">{optionalLabel}</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
