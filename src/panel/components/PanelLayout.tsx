import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Activity, FileText, LayoutDashboard, LogOut, Menu, Receipt, Settings, ShieldCheck, UserRound, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/use-page-meta";
import { api, ApiError } from "../api";
import { useMe } from "../hooks";
import { Spinner } from "./ui";

const NAV: { to: string; label: string; icon: typeof Activity; end?: boolean }[] = [
  { to: "/panel", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/panel/quotations", label: "Quotations", icon: FileText },
  { to: "/panel/invoices", label: "Invoices", icon: Receipt },
  { to: "/panel/clients", label: "Clients", icon: Users },
];
const ADMIN_NAV: typeof NAV = [
  { to: "/panel/settings", label: "Settings", icon: Settings },
  { to: "/panel/users", label: "Users", icon: ShieldCheck },
  { to: "/panel/activity", label: "Activity log", icon: Activity },
];

const Wordmark = () => (
  <Link to="/panel" className="flex items-baseline gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500">
    <span className="font-display text-xl font-semibold lowercase tracking-[-0.04em] text-mist-100">atherin</span>
    <span className="rounded-full border border-white/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-mist-300">Panel</span>
  </Link>
);

export const PanelLayout = () => {
  usePageMeta({ title: "Panel", description: "Atherin management panel.", path: "/panel", noindex: true });
  const me = useMe();
  const qc = useQueryClient();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    const onUnauth = () => {
      qc.clear();
      nav(`/panel/login?next=${encodeURIComponent(loc.pathname + loc.search)}`, { replace: true });
    };
    window.addEventListener("panel:unauthorized", onUnauth);
    return () => window.removeEventListener("panel:unauthorized", onUnauth);
  }, [qc, nav, loc.pathname, loc.search]);

  if (me.isLoading) return <div className="min-h-screen bg-night-900"><Spinner label="Checking your session…" /></div>;
  if (me.error) {
    if (me.error instanceof ApiError && me.error.status === 401) return <Navigate to={`/panel/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
    return (
      <div className="grid min-h-screen place-items-center bg-night-900 p-6 text-center">
        <div>
          <p className="font-display text-xl text-mist-100">The panel is unavailable</p>
          <p className="mt-2 max-w-sm text-sm text-mist-400">{me.error.message}</p>
          <button onClick={() => me.refetch()} className="mt-5 rounded-full border border-white/15 px-5 py-2 text-sm text-mist-100 hover:bg-white/[0.06]">Try again</button>
        </div>
      </div>
    );
  }
  const user = me.data!;
  const items = user.role === "admin" ? [...NAV, ...ADMIN_NAV] : NAV;

  const logout = async () => {
    try {
      await api("POST", "/logout");
    } finally {
      qc.clear();
      nav("/panel/login", { replace: true });
    }
  };

  const navList = (
    <nav aria-label="Panel">
      <ul className="space-y-1">
        {items.map(({ to, label, icon: Icon, end }, i) => (
          <li key={to} className={cn(i === NAV.length && "mt-6 border-t border-white/[0.06] pt-6")}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500",
                  isActive ? "bg-white/[0.07] text-mist-100" : "text-mist-300 hover:bg-white/[0.04] hover:text-mist-100",
                )
              }
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );

  const userBox = (
    <div className="border-t border-white/[0.06] pt-4">
      <Link to="/panel/account" className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500">
        <span aria-hidden className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-aura-orange via-aura-pink to-aura-violet text-xs font-semibold text-night-900">
          <UserRound className="size-4" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm text-mist-100">{user.name}</span>
          <span className="block truncate text-xs text-mist-400">{user.role === "admin" ? "Administrator" : "Staff"}</span>
        </span>
      </Link>
      <button onClick={logout} className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-mist-300 hover:bg-white/[0.04] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500">
        <LogOut className="size-4" aria-hidden /> Sign out
      </button>
    </div>
  );

  return (
    <div className="panel-root min-h-screen bg-night-900 text-mist-100">
      <a href="#panel-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-mist-100 focus:px-4 focus:py-2 focus:text-night-900">
        Skip to content
      </a>
      {/* desktop sidebar */}
      <aside className="panel-chrome fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-white/[0.06] bg-night-950/80 px-4 py-6 backdrop-blur lg:flex">
        <div className="px-2"><Wordmark /></div>
        <div className="mt-8 flex-1 overflow-y-auto">{navList}</div>
        {userBox}
      </aside>
      {/* mobile top bar */}
      <div className="panel-chrome sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-night-950/90 px-4 py-3 backdrop-blur lg:hidden">
        <Wordmark />
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="panel-mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="grid size-10 place-items-center rounded-full border border-white/15 text-mist-100"
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>
      {open && (
        <div id="panel-mobile-nav" className="panel-chrome fixed inset-x-0 top-[65px] bottom-0 z-30 overflow-y-auto bg-night-950/95 px-4 py-6 backdrop-blur lg:hidden">
          {navList}
          <div className="mt-6">{userBox}</div>
        </div>
      )}
      <main id="panel-main" tabIndex={-1} className="px-4 py-6 focus:outline-none sm:px-6 sm:py-8 lg:ml-60 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">
          <Suspense fallback={<Spinner />}>
            <Outlet context={{ user }} />
          </Suspense>
        </div>
      </main>
    </div>
  );
};
