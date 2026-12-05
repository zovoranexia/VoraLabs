import { ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";
import { LogoMark, LogoWordmark } from "@/components/layout/logo";
import { getAdminUser } from "@/lib/admin/guard";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/admin" } = await searchParams;
  if (await getAdminUser()) redirect(next.startsWith("/admin") ? next : "/admin");

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* ── Brand panel (desktop) ─────────────────────────────────────────── */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-navy via-slate-900 to-sky-900 lg:block" aria-hidden>
        {/* dot grid + soft glow */}
        <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(148,163,184,0.35)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(circle_at_50%_48%,black,transparent_72%)]" />
        <div className="absolute left-1/2 top-[48%] size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/20 blur-3xl" />
        {/* concentric rings */}
        {/* outer dashed ring turns slowly one way (with a small sky satellite), the inner ring carries the orange dot the other way */}
        <div className="absolute left-1/2 top-[48%] size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-sky-300/20">
          <div className="absolute inset-0 animate-spin [animation-direction:reverse] [animation-duration:70s] motion-reduce:animate-none">
            <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-300 shadow-[0_0_12px_3px_rgba(125,211,252,0.5)]" />
          </div>
        </div>
        <div className="absolute left-1/2 top-[48%] size-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-sky-300/25">
          <div className="absolute inset-0 animate-spin [animation-duration:22s] motion-reduce:animate-none">
            <span className="absolute left-1/2 top-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cta shadow-[0_0_18px_4px_rgba(249,115,22,0.55)]" />
          </div>
        </div>

        <div className="relative flex h-full flex-col items-center justify-center px-12 text-center text-white">
          <LogoMark className="h-28 text-white dark:text-white" />
          <div className="mt-6 flex items-baseline gap-4 text-5xl font-black uppercase leading-none tracking-[0.22em]">
            <span>Vora</span>
            <span className="text-brand">Labs</span>
          </div>
          <p className="mt-5 text-xl font-medium text-slate-200">Websites &amp; web apps that scale.</p>
          <p className="mt-10 flex items-center gap-4 text-[0.7rem] font-bold uppercase tracking-[0.35em] text-sky-300/90">
            <span className="h-px w-10 bg-sky-300/50" /> Vora Labs back office <span className="h-px w-10 bg-sky-300/50" />
          </p>
        </div>
      </aside>

      {/* ── Sign-in panel ─────────────────────────────────────────────────── */}
      <section className="relative flex flex-col justify-center bg-gradient-to-b from-white to-surface-strong px-6 py-12 sm:px-12">
        {/* compact brand header for small screens */}
        <div className="mx-auto mb-10 flex w-full max-w-sm items-center gap-3 lg:hidden">
          <LogoMark className="h-10" />
          <LogoWordmark />
        </div>

        <div className="mx-auto w-full max-w-sm">
          <span className="block h-0.5 w-10 bg-cta" aria-hidden />
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-navy">Admin sign in</h1>
          <p className="mb-8 mt-2 text-sm text-muted">Authorised team members only.</p>
          <LoginForm next={next} />
          <p className="mt-6 flex items-start justify-center gap-2 text-xs text-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
            <span>Protected area. Sign-in attempts are rate-limited and monitored.</span>
          </p>
        </div>
      </section>
    </main>
  );
}
