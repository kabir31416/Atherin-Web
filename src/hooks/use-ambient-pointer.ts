import { useEffect } from "react";

/**
 * One passive pointer listener for the whole site (fine pointers only):
 *  - writes --cx / --cy on <html> for the cursor-following ambient light;
 *  - writes --mx / --my on the hovered `.spotlight` card for its glowing border.
 * Work is batched into a single requestAnimationFrame.
 */
export const useAmbientPointer = () => {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const root = document.documentElement;
    const lightOn = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last: PointerEvent | null = null;

    const apply = () => {
      raf = 0;
      const e = last;
      if (!e) return;
      if (lightOn) {
        root.style.setProperty("--cx", `${e.clientX}px`);
        root.style.setProperty("--cy", `${e.clientY}px`);
      }
      const card = (e.target as Element | null)?.closest?.(".spotlight") as HTMLElement | null;
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
};
