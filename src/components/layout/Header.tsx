import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/brand/Logo";
import { navLinks, site } from "@/data/site";
import { serviceGroups } from "@/data/services";
import { cn } from "@/lib/utils";

const linkBase =
  "relative inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors duration-300 hover:bg-white/[0.06]";

/** Desktop Services mega-menu: hover-intent + click + full keyboard support. */
const ServicesMenu = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const panelId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number>();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const enter = () => {
    window.clearTimeout(closeTimer.current);
    if (window.matchMedia("(hover: hover)").matches) setOpen(true);
  };
  const leave = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };

  const active = pathname.startsWith("/services");

  return (
    <div
      ref={wrapRef}
      className="relative"
      onPointerEnter={enter}
      onPointerLeave={leave}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={btnRef}
        type="button"
        className={cn(linkBase, active || open ? "text-mist-100" : "text-mist-300 hover:text-mist-100")}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={(e) => {
          // A mouse that hovered in has already opened the menu; a click should not snap it shut.
          // Keyboard (detail === 0) and touch still toggle.
          const hoverMouse = e.detail > 0 && window.matchMedia("(hover: hover)").matches;
          setOpen((v) => (hoverMouse ? true : !v));
        }}
      >
        Services
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-300", open && "rotate-180")} aria-hidden="true" />
        {active && <span className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-flare-500 shadow-[0_0_8px_#FF743D]" aria-hidden="true" />}
      </button>

      <div
        id={panelId}
        className={cn(
          "absolute left-1/2 top-full w-[760px] -translate-x-1/2 pt-4 transition-[opacity,transform,visibility] duration-300 ease-out-expo",
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
        )}
      >
        <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-night-800/95 shadow-panel backdrop-blur-xl">
          <ul className="grid grid-cols-2 gap-1 p-3">
            {serviceGroups.map((g) => (
              <li key={g.id}>
                <Link
                  to={`/services#${g.id}`}
                  tabIndex={open ? 0 : -1}
                  className="group flex items-center gap-4 rounded-2xl p-3 transition-colors hover:bg-white/[0.05] focus-visible:bg-white/[0.05]"
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-night-700 ring-1 ring-white/[0.06] transition-colors group-hover:bg-night-600">
                    <img src={g.image} alt="" width={56} height={56} loading="lazy" decoding="async" className="h-12 w-12 object-contain" />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-[14px] font-medium text-mist-100">
                      <span className="font-mono text-[10px] text-mist-400">{g.index}</span>
                      {g.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] text-mist-400">{g.tagline}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-white/[0.06] bg-white/[0.02] px-6 py-4">
            <p className="text-[13px] text-mist-400">Not sure where your project fits? We'll help you scope it.</p>
            <Link
              to="/services"
              tabIndex={open ? 0 : -1}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-mist-100 hover:text-flare-400"
            >
              All services <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const location = useLocation();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation
  useEffect(() => {
    setOpen(false);
    setMobileServices(false);
  }, [location.pathname, location.hash]);

  // Lock scroll + Escape to close while the mobile menu is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const otherLinks = navLinks.filter((l) => l.to !== "/services" && l.to !== "/contact");

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          "transition-[background-color,box-shadow] duration-500",
          scrolled || open ? "glass-header shadow-[0_1px_0_rgba(255,255,255,0.06)]" : "bg-transparent",
        )}
      >
        <nav className="container-site flex h-[var(--header-h)] items-center justify-between gap-6" aria-label="Main">
          <Logo tone="light" />

          <div className="hidden items-center gap-0.5 lg:flex">
            <ServicesMenu />
            {otherLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => cn(linkBase, isActive ? "text-mist-100" : "text-mist-300 hover:text-mist-100")}
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive && <span className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-flare-500 shadow-[0_0_8px_#FF743D]" aria-hidden="true" />}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center gap-1.5 lg:flex">
            <Button asChild variant="ghost" size="sm">
              <a href={site.clientAreaUrl}>Client Area</a>
            </Button>
            <Button asChild variant="accent" size="sm">
              <Link to="/contact">
                Start a Project
                <ArrowRight className="transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-mist-100 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-x-0 bottom-0 top-[var(--header-h)] overflow-y-auto bg-night-900/[0.97] backdrop-blur-xl transition-[opacity,visibility] duration-300 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
        aria-hidden={!open}
      >
        <div className="container-site flex min-h-full flex-col pb-10 pt-4">
          <ul className="flex flex-col">
            <li className="border-b border-white/[0.08]">
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={() => setMobileServices((v) => !v)}
                aria-expanded={mobileServices}
                aria-controls="mobile-services"
                className="flex w-full items-center justify-between py-5 text-left font-display text-3xl font-medium tracking-tight text-mist-100"
              >
                Services
                <ChevronDown className={cn("h-6 w-6 transition-transform", mobileServices && "rotate-180")} aria-hidden="true" />
              </button>
              <ul id="mobile-services" hidden={!mobileServices} className="pb-4">
                {serviceGroups.map((g) => (
                  <li key={g.id}>
                    <Link to={`/services#${g.id}`} tabIndex={open ? 0 : -1} className="flex items-center gap-3 py-2.5">
                      <img src={g.image} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-lg bg-night-700 object-contain p-1 ring-1 ring-white/[0.06]" />
                      <span className="text-[15px] font-medium text-mist-200">{g.title}</span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/services" tabIndex={open ? 0 : -1} className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-flare-400">
                    All services <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </li>
            {navLinks
              .filter((l) => l.to !== "/services")
              .map((link) => (
                <li key={link.to} className="border-b border-white/[0.08]">
                  <NavLink
                    to={link.to}
                    tabIndex={open ? 0 : -1}
                    className={({ isActive }) =>
                      cn("flex items-center justify-between py-5 font-display text-3xl font-medium tracking-tight", isActive ? "text-gradient-warm" : "text-mist-100")
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
          </ul>
          <div className="mt-auto flex flex-col gap-3 pt-10">
            <Button asChild variant="accent" size="lg" tabIndex={open ? 0 : -1}>
              <Link to="/contact">Start a Project</Link>
            </Button>
            <Button asChild variant="outline" size="lg" tabIndex={open ? 0 : -1}>
              <a href={site.clientAreaUrl}>Client Area</a>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
