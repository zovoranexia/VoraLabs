"use client";

import {
  Activity,
  BookOpen,
  CalendarClock,
  ChevronsLeft,
  ChevronsRight,
  CircleHelp,
  ExternalLink,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  Quote,
  Search,
  Settings2,
  Users,
  UserCog,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LogoMark, LogoWordmark } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
  adminOnly?: boolean;
}

export function AdminShell({
  user,
  badges,
  signOutAction,
  children,
}: {
  user: { name: string; email: string; role: "ADMIN" | "EDITOR" };
  badges: { leads: number; chat: number };
  signOutAction: () => Promise<void>;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem("admin:collapsed") === "1");
    } catch {
      /* storage unavailable */
    }
  }, []);
  useEffect(() => setMobileOpen(false), [pathname]);

  const toggle = () =>
    setCollapsed((c) => {
      try {
        window.localStorage.setItem("admin:collapsed", c ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !c;
    });

  const groups: { title: string; items: NavItem[] }[] = [
    {
      title: "Overview",
      items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
    },
    {
      title: "Inbox",
      items: [
        { href: "/admin/leads", label: "Leads", icon: Inbox, badge: badges.leads },
        { href: "/admin/bookings", label: "Consultations", icon: CalendarClock },
        { href: "/admin/chat", label: "Live chat", icon: MessagesSquare, badge: badges.chat },
        { href: "/admin/demo-activity", label: "Demo activity", icon: Activity, adminOnly: true },
      ],
    },
    {
      title: "Content",
      items: [
        { href: "/admin/projects", label: "Portfolio", icon: FolderKanban },
        { href: "/admin/services", label: "Service packages", icon: Wrench },
        { href: "/admin/testimonials", label: "Testimonials", icon: Quote },
        { href: "/admin/blog", label: "Blog", icon: BookOpen },
        { href: "/admin/faqs", label: "FAQ", icon: CircleHelp },
      ],
    },
    {
      title: "Settings",
      items: [
        { href: "/admin/seo", label: "SEO & analytics", icon: Search, adminOnly: true },
        { href: "/admin/users", label: "Users", icon: Users, adminOnly: true },
        { href: "/admin/account", label: "My account", icon: UserCog },
      ],
    },
  ];

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));

  const sidebar = (compact: boolean) => (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className={cn("flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-4", compact && "justify-center px-2")}>
        <LogoMark className="h-8 shrink-0 text-white dark:text-white" />
        {!compact && (
          <span className="flex items-center gap-2">
            <LogoWordmark invert className="text-[0.8rem]" />
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">Admin</span>
          </span>
        )}
      </div>
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {groups.map((g) => {
          const items = g.items.filter((i) => !i.adminOnly || user.role === "ADMIN");
          if (items.length === 0) return null;
          return (
            <div key={g.title}>
              {!compact && <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-widest text-slate-500">{g.title}</p>}
              <ul className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={compact ? item.label : undefined}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                          active ? "bg-sky-500/15 text-sky-300" : "text-slate-300 hover:bg-white/5 hover:text-white",
                          compact && "justify-center px-0",
                        )}
                      >
                        <Icon className="size-5 shrink-0" aria-hidden />
                        {!compact && <span className="flex-1">{item.label}</span>}
                        {!!item.badge && item.badge > 0 && (
                          <span className={cn("rounded-full bg-cta px-2 py-0.5 text-[11px] font-extrabold text-white", compact && "absolute right-1.5 top-0.5 px-1.5 text-[10px]")}>{item.badge > 99 ? "99+" : item.badge}</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
      <div className="shrink-0 border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white", compact && "justify-center px-0")} title="View site">
          <ExternalLink className="size-5 shrink-0" aria-hidden />
          {!compact && "View site"}
        </a>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen">
      {/* desktop sidebar */}
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden bg-navy transition-[width] duration-200 lg:block", collapsed ? "w-[4.5rem]" : "w-64")}>{sidebar(collapsed)}</aside>

      {/* mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-navy shadow-2xl">
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="absolute right-3 top-3.5 z-10 inline-flex size-9 items-center justify-center rounded-full bg-white/10 text-white">
              <X className="size-5" aria-hidden />
            </button>
            {sidebar(false)}
          </aside>
        </div>
      )}

      <div className={cn("transition-[padding] duration-200", collapsed ? "lg:pl-[4.5rem]" : "lg:pl-64")}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu" className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card lg:hidden">
            <Menu className="size-5" aria-hidden />
          </button>
          <button type="button" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="hidden size-10 items-center justify-center rounded-xl border border-border bg-card hover:border-brand lg:inline-flex">
            {collapsed ? <ChevronsRight className="size-5" aria-hidden /> : <ChevronsLeft className="size-5" aria-hidden />}
          </button>
          <p className="hidden text-xs text-muted md:block">
            <Settings2 className="mr-1 inline size-3.5" aria-hidden />
            All times shown in Dili time (TLT, UTC+9) · Prices in USD
          </p>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold leading-tight">{user.name}</p>
              <p className="text-xs text-muted">
                {user.role === "ADMIN" ? "Administrator" : "Editor"} · {user.email}
              </p>
            </div>
            <form action={signOutAction}>
              <button type="submit" className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-semibold hover:border-red-400 hover:text-red-600">
                <LogOut className="size-4" aria-hidden /> <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </header>
        <main className="px-4 py-8 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
