import { useEffect, type RefObject } from "react";

/**
 * Scroll-linked progress for an element, 0 → 1, written to the CSS custom
 * property `--p` on the element (and passed to `onProgress`).
 *  start: progress is 0 when the element's top reaches `start` × viewport height
 *  end:   progress is 1 when the element's bottom reaches `end` × viewport height
 * Under reduced motion progress is pinned to 1.
 */
export const useScrollProgress = (
  ref: RefObject<HTMLElement>,
  { start = 0.85, end = 0.35, onProgress }: { start?: number; end?: number; onProgress?: (p: number) => void } = {},
) => {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      onProgress?.(1);
      return;
    }
    let raf = 0;
    let visible = false;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const from = vh * start; // top crosses this → 0
      const to = vh * end; // bottom crosses this → 1
      const total = r.height + (from - to);
      const p = Math.min(1, Math.max(0, (from - r.top) / total));
      el.style.setProperty("--p", p.toFixed(4));
      onProgress?.(p);
    };
    const onScroll = () => {
      if (visible && !raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) update();
    });
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
    // onProgress is intentionally excluded: callers pass stable callbacks or none
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, start, end]);
};
