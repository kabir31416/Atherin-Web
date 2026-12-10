import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Decide whether to run real-time WebGL. Everything else (phones, tablets,
 * low-memory devices, data-saver, reduced motion, no WebGL) keeps the
 * pre-rendered poster — same scene, zero runtime cost.
 */
const canRunWebGL = () => {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (!window.matchMedia("(pointer: fine)").matches) return false;
  if (window.innerWidth < 1024) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  if (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency < 4) return false;
  try {
    const c = document.createElement("canvas");
    return !!c.getContext("webgl2");
  } catch {
    return false;
  }
};

/** `interactive={false}` never loads WebGL (poster only). */
const HeroStage = ({ className, interactive = true }: { className?: string; interactive?: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!interactive || !canRunWebGL()) return;
    let disposed = false;
    let handle: { dispose: () => void } | undefined;

    // Load after first paint / when the main thread is idle.
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const idle = (cb: () => void) => (w.requestIdleCallback ? w.requestIdleCallback(cb, { timeout: 1500 }) : window.setTimeout(cb, 400));

    idle(async () => {
      try {
        const { mountHero } = await import("@/three/hero-runtime");
        if (disposed || !canvasRef.current) return;
        handle = mountHero(canvasRef.current, () => !disposed && setLive(true));
      } catch {
        /* keep poster on any failure */
      }
    });

    return () => {
      disposed = true;
      handle?.dispose();
    };
  }, [interactive]);

  return (
    <div className={cn("relative aspect-square w-full", className)} aria-hidden="true">
      <img
        src="/3d/hero.webp"
        alt=""
        width={1200}
        height={1200}
        decoding="async"
        {...{ fetchpriority: "high" }}
        className={cn("absolute inset-0 h-full w-full object-contain transition-opacity duration-700", live ? "opacity-0" : "opacity-100")}
      />
      <canvas
        ref={canvasRef}
        className={cn("absolute inset-0 h-full w-full transition-opacity duration-700", live ? "opacity-100" : "opacity-0")}
      />
    </div>
  );
};

export default HeroStage;
