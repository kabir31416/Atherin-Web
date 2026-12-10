import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { useAmbientPointer } from "@/hooks/use-ambient-pointer";

/** Scroll to top on route change, or to the #hash target when present. */
const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // wait for lazy page content to render
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0;
      let settle = 0;
      const tick = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ block: "start" });
          // Late layout changes above the target (web fonts, images) can shift it
          // after the smooth scroll starts — re-align once things have settled.
          settle = window.setTimeout(() => {
            const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
            if (Math.abs(el.getBoundingClientRect().top - offset) > 24) el.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior });
          }, 900);
        } else if (tries++ < 20) window.setTimeout(tick, 50);
      };
      tick();
      return () => window.clearTimeout(settle);
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
};

const PageFallback = () => <div className="min-h-screen" aria-busy="true" />;

const SiteLayout = () => {
  const { pathname } = useLocation();
  useAmbientPointer();
  return (
  <>
    {/* Ambient layers: cursor-following light (behind content) + static film grain */}
    <div className="cursor-light" aria-hidden="true" />
    <div className="grain" aria-hidden="true" />
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-mist-100 focus:px-5 focus:py-3 focus:text-sm focus:text-night-900"
    >
      Skip to content
    </a>
    <ScrollManager />
    <Header />
    <main id="main" tabIndex={-1} className="outline-none">
      <Suspense fallback={<PageFallback />}>
        {/* Keyed wrapper: each route change replays a short entrance */}
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </Suspense>
    </main>
    <Footer />
  </>
  );
};

export default SiteLayout;
