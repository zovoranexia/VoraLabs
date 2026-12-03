import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** shadcn-style variants. Use `buttonVariants()` directly on <Link>/<a>, or <Button> for real buttons. */
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        /** Primary conversion CTA (Vivid Orange). */
        primary: "bg-cta text-white shadow-lg shadow-orange-500/25 hover:bg-cta-strong hover:shadow-orange-500/40",
        brand: "bg-brand text-white shadow-lg shadow-sky-500/25 hover:bg-brand-strong",
        dark: "bg-navy text-white hover:bg-slate-800 dark:bg-white dark:text-navy dark:hover:bg-slate-200",
        outline: "border border-border bg-card text-foreground hover:border-brand hover:text-brand",
        ghost: "text-foreground hover:bg-surface-strong",
        /** For use on dark navy bands. */
        light: "bg-white text-navy hover:bg-slate-100",
        "outline-light": "border border-white/30 text-white hover:bg-white/10",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-sm sm:text-base",
        lg: "h-13 px-8 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & ButtonVariants) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
