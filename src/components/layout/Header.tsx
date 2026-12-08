import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/brand/Logo";
import { navLinks, site } from "@/data/site";
import { cn } from "@/lib/utils";

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation
  useEffect(() => setOpen(false), [location.pathname, location.hash]);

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

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          "transition-[background-color,box-shadow,backdrop-filter] duration-500",
          scrolled || open ? "glass-header shadow-[0_1px_0_rgba(11,11,13,0.06)]" : "bg-transparent",
        )}
      >
        <nav className="container-site flex h-[var(--header-h)] items-center justify-between gap-6" aria-label="Main">
          <Logo />

          <ul className="hidden items-center gap-1 rounded-full border border-ink-900/[0.07] bg-white/60 p-1 backdrop-blur-md lg:flex">
            {navLinks.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      "block rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300",
                      isActive ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-black/[0.05] hover:text-ink-900",
                    )
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-2 lg:flex">
            <Button asChild variant="ghost" size="sm">
              <a href={site.clientAreaUrl}>Client Area</a>
            </Button>
            <Button asChild variant="default" size="sm">
              <Link to="/contact">
                Start a project
                <ArrowRight className="transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-ink-900/10 bg-white/70 text-ink-900 lg:hidden"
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
          "fixed inset-x-0 bottom-0 top-[var(--header-h)] overflow-y-auto bg-paper-100 transition-[opacity,visibility] duration-300 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
        aria-hidden={!open}
      >
        <div className="container-site flex min-h-full flex-col pb-10 pt-6">
          <ul className="flex flex-col">
            {navLinks.map((link, i) => (
              <li
                key={link.to}
                className={cn("border-b border-ink-900/10 transition-all duration-500", open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0")}
                style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}
              >
                <NavLink
                  to={link.to}
                  tabIndex={open ? 0 : -1}
                  className={({ isActive }) =>
                    cn("flex items-center justify-between py-5 font-display text-3xl font-medium tracking-tight", isActive ? "text-ember" : "text-ink-900")
                  }
                >
                  {link.label}
                  <span className="font-mono text-xs text-silver-500">{String(i + 1).padStart(2, "0")}</span>
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-3 pt-10">
            <Button asChild variant="accent" size="lg" tabIndex={open ? 0 : -1}>
              <Link to="/contact">Start Your Project</Link>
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
