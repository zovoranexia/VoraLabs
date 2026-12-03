import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function Section({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn("scroll-mt-24 py-16 sm:py-24", className)}>
      {children}
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  invert = false,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
  invert?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p className={cn("mb-3 text-sm font-bold uppercase tracking-widest", invert ? "text-sky-300" : "text-brand")}>{eyebrow}</p>
      )}
      <h2 className={cn("text-3xl font-extrabold tracking-tight text-balance sm:text-4xl", invert ? "text-white" : "text-foreground")}>{title}</h2>
      {subtitle && <p className={cn("mt-4 text-lg text-pretty", invert ? "text-slate-300" : "text-muted")}>{subtitle}</p>}
    </div>
  );
}
