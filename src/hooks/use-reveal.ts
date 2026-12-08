import { useEffect, useRef } from "react";

/**
 * Adds `is-visible` to the element once it scrolls into view.
 * Pair with the `.reveal` class from index.css. Respects reduced motion via CSS.
 */
export const useReveal = <T extends HTMLElement>(options?: IntersectionObserverInit) => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-visible");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08, ...options },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [options]);

  return ref;
};
