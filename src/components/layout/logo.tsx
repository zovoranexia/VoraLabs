import { SITE_NAME } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Brand "V" mark (inline SVG, inherits the page palette). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("size-9", className)}>
      <defs>
        <linearGradient id="vd-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0EA5E9" />
          <stop offset="1" stopColor="#0F172A" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#vd-logo)" />
      <path d="M9 11h6.2L20 24.6 24.8 11H31L22.6 31h-5.2L9 11z" fill="#fff" />
    </svg>
  );
}

export function Logo({ className, invert = false }: { className?: string; invert?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5", className)} aria-label={`${SITE_NAME} home`}>
      <LogoMark />
      <span className={cn("text-xl font-extrabold tracking-tight", invert ? "text-white" : "text-foreground")}>
        Vora<span className="text-brand">Dev</span>
      </span>
    </Link>
  );
}
