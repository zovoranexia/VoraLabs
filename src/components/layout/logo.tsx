import { SITE_NAME } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Vora Labs "V" mark: two shards. The left shard follows the text colour (deep navy in light mode, white in dark mode
 * or whenever a `text-*` class is passed); the right shard is the brand electric blue.
 * Source artwork: /public/brand/vora-labs-original.png — vector copies in /public/brand/*.svg.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="120 365 352 295" aria-hidden focusable="false" className={cn("h-9 w-auto text-navy dark:text-white", className)}>
      <path d="M125 372 L246 428 L293 650 Z" fill="currentColor" />
      <path d="M466 372 L343 428 L297 652 Z" fill="#0EA5E9" />
    </svg>
  );
}

/** Stacked "VORA / LABS" wordmark — first line in text colour, second in brand blue (mirrors the original logo). */
export function LogoWordmark({ className, invert = false }: { className?: string; invert?: boolean }) {
  return (
    <span className={cn("flex flex-col text-[0.95rem] font-black uppercase leading-[1.05] tracking-[0.2em]", className)} aria-hidden>
      <span className={invert ? "text-white" : "text-foreground"}>Vora</span>
      <span className="text-brand">Labs</span>
    </span>
  );
}

export function Logo({ className, invert = false }: { className?: string; invert?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-3", className)} aria-label={`${SITE_NAME} home`}>
      <LogoMark className={invert ? "text-white dark:text-white" : undefined} />
      <LogoWordmark invert={invert} />
    </Link>
  );
}
