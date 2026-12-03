import { redirect } from "next/navigation";
import { LogoMark } from "@/components/layout/logo";
import { getAdminUser } from "@/lib/admin/guard";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/admin" } = await searchParams;
  if (await getAdminUser()) redirect(next.startsWith("/admin") ? next : "/admin");

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy via-slate-900 to-sky-900 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-card p-8 shadow-2xl sm:p-10">
        <div className="flex items-center gap-3">
          <LogoMark className="size-11" />
          <div>
            <p className="text-lg font-extrabold leading-tight">
              Vora<span className="text-brand">Dev</span> Admin
            </p>
            <p className="text-xs text-muted">Content, leads & settings</p>
          </div>
        </div>
        <h1 className="mt-8 text-2xl font-extrabold">Sign in</h1>
        <p className="mb-6 mt-1 text-sm text-muted">Authorised team members only.</p>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
