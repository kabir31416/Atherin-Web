import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Check, Globe2, Lock, Search } from "lucide-react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/** Design canvas size. The whole composition is scaled to fit its container. */
const CANVAS = 620;

interface LayerProps {
  depth: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** A parallax layer: moves with the pointer proportionally to its depth. */
const Layer = ({ depth, className, style, children }: LayerProps) => (
  <div
    className={cn("absolute will-change-transform", className)}
    style={{
      ...style,
      transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth}px), 0)`,
      transition: "transform 0.6s cubic-bezier(0.22,1,0.36,1)",
    }}
  >
    {children}
  </div>
);

const WindowDots = () => (
  <span className="flex gap-1.5" aria-hidden="true">
    <span className="h-2 w-2 rounded-full bg-ink-900/15" />
    <span className="h-2 w-2 rounded-full bg-ink-900/15" />
    <span className="h-2 w-2 rounded-full bg-ember-500" />
  </span>
);

const CodePanel = () => (
  <div className="glass-panel w-[272px] rounded-2xl p-4">
    <div className="flex items-center justify-between">
      <WindowDots />
      <span className="font-mono text-[10px] text-silver-500">project.ts</span>
    </div>
    <pre className="mt-4 font-mono text-[11px] leading-[1.75] text-ink-700">
      <span className="text-silver-500">01 </span>
      <span className="text-ember-700">const</span> product = <span className="text-ink-900">build</span>({"{"}
      {"\n"}
      <span className="text-silver-500">02 </span>  web: <span className="text-ember-700">true</span>,{"\n"}
      <span className="text-silver-500">03 </span>  mobile: [<span className="text-emerald-700">"android"</span>, <span className="text-emerald-700">"ios"</span>],{"\n"}
      <span className="text-silver-500">04 </span>  cloud: <span className="text-emerald-700">"secure"</span>,{"\n"}
      <span className="text-silver-500">05 </span>{"}"});<span className="ml-0.5 inline-block h-3 w-[6px] translate-y-0.5 animate-pulse-dot bg-ember-500" />
    </pre>
  </div>
);

const PhonePanel = () => (
  <div className="glass-panel w-[148px] rounded-[26px] p-2">
    <div className="overflow-hidden rounded-[20px] bg-ink-900 p-3">
      <div className="mx-auto h-1.5 w-10 rounded-full bg-white/15" />
      <div className="mt-4 flex items-center justify-between">
        <span className="h-2 w-12 rounded-full bg-white/70" />
        <span className="h-5 w-5 rounded-full bg-ember-500" />
      </div>
      <div className="mt-4 rounded-xl bg-gradient-to-br from-ember-500 to-ember-700 p-3">
        <span className="block h-1.5 w-10 rounded-full bg-white/60" />
        <span className="mt-2 block h-3 w-16 rounded-full bg-white" />
        <span className="mt-5 block h-1.5 w-20 rounded-full bg-white/40" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-lg bg-white/[0.07] p-2">
            <span className="block h-4 w-4 rounded-md bg-white/20" />
            <span className="mt-2 block h-1.5 w-8 rounded-full bg-white/25" />
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-around border-t border-white/10 pt-2.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn("h-1.5 w-1.5 rounded-full", i === 0 ? "bg-ember-500" : "bg-white/25")} />
        ))}
      </div>
    </div>
  </div>
);

const CloudPanel = () => (
  <div className="glass-panel w-[228px] rounded-2xl p-4">
    <div className="flex items-center justify-between">
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-silver-500">Deployment</span>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
        <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-500" />
        Live
      </span>
    </div>
    <div className="mt-4 flex h-14 items-end gap-1" aria-hidden="true">
      {[38, 52, 44, 66, 58, 74, 62, 80, 72, 88, 78, 92].map((h, i) => (
        <span
          key={i}
          className={cn("flex-1 rounded-sm", i === 11 ? "bg-ember-500" : "bg-ink-900/[0.12]")}
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
    <div className="mt-4 space-y-2 border-t border-ink-900/[0.07] pt-3 text-[11px] text-ink-700">
      <p className="flex items-center gap-2">
        <Lock className="h-3 w-3 text-ember-600" aria-hidden="true" /> SSL secured
        <Check className="ml-auto h-3 w-3 text-emerald-600" aria-hidden="true" />
      </p>
      <p className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full border border-ember-600" aria-hidden="true" /> Backups scheduled
        <Check className="ml-auto h-3 w-3 text-emerald-600" aria-hidden="true" />
      </p>
    </div>
  </div>
);

const DomainPanel = () => (
  <div className="glass-panel w-[236px] rounded-2xl p-3">
    <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 ring-1 ring-ink-900/[0.06]">
      <Search className="h-3.5 w-3.5 text-silver-500" aria-hidden="true" />
      <span className="font-mono text-[12px] text-ink-900">yourbrand</span>
      <span className="font-mono text-[12px] text-ember-700">.com</span>
      <span className="ml-auto rounded-md bg-ink-900 px-2 py-1 text-[10px] font-medium text-white">Search</span>
    </div>
    <div className="mt-2 flex items-center gap-2 px-1 py-1.5 text-[11px] text-ink-700">
      <Globe2 className="h-3.5 w-3.5 text-ember-600" aria-hidden="true" />
      Domain · DNS · Hosting
    </div>
  </div>
);

/** Orbit ring with a satellite. Rendered flat then tilted by its parent. */
const Orbit = ({ size, duration, reverse, dot = "bg-ember-500", dashed }: { size: number; duration: number; reverse?: boolean; dot?: string; dashed?: boolean }) => (
  <div
    className={cn("absolute left-1/2 top-1/2 rounded-full border", dashed ? "border-dashed border-ink-900/[0.12]" : "border-ink-900/[0.1]")}
    style={{
      width: size,
      height: size,
      marginLeft: -size / 2,
      marginTop: -size / 2,
      animation: `${reverse ? "orbit-reverse" : "orbit"} ${duration}s linear infinite`,
    }}
  >
    <span className={cn("absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-paper-100", dot)} />
  </div>
);

const HeroVisual = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // Fit the fixed-size canvas into the responsive wrapper
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const fit = () => canvas.style.setProperty("--scale", String(Math.min(1.08, wrap.clientWidth / CANVAS)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // Pointer parallax (fine pointers only, disabled for reduced motion)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduced || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        canvas.style.setProperty("--px", x.toFixed(3));
        canvas.style.setProperty("--py", y.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduced]);

  return (
    <div ref={wrapRef} className="relative mx-auto aspect-square w-full max-w-[640px]" aria-hidden="true">
      <div
        ref={canvasRef}
        className="absolute left-1/2 top-1/2"
        style={{
          width: CANVAS,
          height: CANVAS,
          marginLeft: -CANVAS / 2,
          marginTop: -CANVAS / 2,
          transform: "scale(var(--scale, 1))",
        }}
      >
        {/* Atmosphere */}
        <div
          className="absolute inset-[8%] rounded-full"
          style={{ background: "radial-gradient(circle at 62% 66%, rgba(240,86,29,0.28), rgba(240,86,29,0) 62%)" }}
        />

        {/* Tilted orbit system */}
        <Layer depth={-6} className="inset-0" style={{ perspective: "1200px" }}>
          <div className="absolute inset-0" style={{ transform: "rotateX(68deg) rotateZ(-18deg)", transformStyle: "preserve-3d" }}>
            <Orbit size={600} duration={60} />
            <Orbit size={470} duration={42} reverse dashed dot="bg-ink-900" />
          </div>
        </Layer>

        {/* Eclipse-lit sphere */}
        <Layer depth={4} className="left-1/2 top-1/2 -ml-[170px] -mt-[170px] h-[340px] w-[340px]">
          <div
            className="relative h-full w-full rounded-full"
            style={{
              background:
                "radial-gradient(circle at 34% 28%, #3a3a42 0%, #17171b 38%, #0B0B0D 70%)",
              boxShadow:
                "inset -18px -22px 40px rgba(240,86,29,0.55), inset 10px 12px 30px rgba(255,255,255,0.06), 0 40px 80px -30px rgba(11,11,13,0.55), 0 0 0 1px rgba(11,11,13,0.9)",
            }}
          >
            {/* Lat/long lines */}
            <svg viewBox="0 0 340 340" className="absolute inset-0 h-full w-full opacity-[0.22]">
              <defs>
                <clipPath id="sphere-clip">
                  <circle cx="170" cy="170" r="169" />
                </clipPath>
              </defs>
              <g clipPath="url(#sphere-clip)" fill="none" stroke="#fff" strokeWidth="0.6">
                {[40, 85, 130, 170, 210, 255, 300].map((y) => (
                  <ellipse key={y} cx="170" cy={y} rx={Math.sqrt(Math.max(0, 170 ** 2 - (y - 170) ** 2))} ry="9" />
                ))}
                {[30, 80, 125].map((rx) => (
                  <ellipse key={rx} cx="170" cy="170" rx={rx} ry="169" />
                ))}
              </g>
            </svg>
            {/* Rim light */}
            <div
              className="absolute -inset-[2px] rounded-full"
              style={{
                background: "conic-gradient(from 90deg, rgba(255,154,102,0.95), rgba(240,86,29,0) 28%, rgba(240,86,29,0) 72%, rgba(255,154,102,0.95))",
                mask: "radial-gradient(circle, transparent 69.4%, #000 70%)",
                WebkitMask: "radial-gradient(circle, transparent 69.4%, #000 70%)",
                filter: "blur(0.5px)",
              }}
            />
            {/* Logo-esque core marker */}
            <div className="absolute left-1/2 top-1/2 -ml-7 -mt-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm">
              <span className="font-display text-xl font-semibold text-white">a</span>
              <span className="ml-0.5 mt-2.5 h-1.5 w-1.5 rounded-full bg-ember-500" />
            </div>
          </div>
        </Layer>

        {/* Floating interface panels */}
        <Layer depth={14} className="left-0 top-[64px]">
          <div className={cn(!reduced && "animate-float")}>
            <CodePanel />
          </div>
        </Layer>
        <Layer depth={20} className="right-[8px] top-[150px]">
          <div className={cn(!reduced && "animate-float-late")}>
            <PhonePanel />
          </div>
        </Layer>
        <Layer depth={10} className="bottom-[54px] left-[34px]">
          <div className={cn(!reduced && "animate-float-late")}>
            <CloudPanel />
          </div>
        </Layer>
        <Layer depth={16} className="bottom-[22px] right-[40px]">
          <div className={cn(!reduced && "animate-float")}>
            <DomainPanel />
          </div>
        </Layer>

        {/* Data callouts */}
        <div className="absolute right-[96px] top-[28px] font-mono text-[10px] uppercase tracking-[0.16em] text-silver-500">
          <span className="mr-2 inline-block h-px w-8 translate-y-[-3px] bg-silver-300" />
          24.36°N · 88.84°E
        </div>
      </div>
    </div>
  );
};

export default HeroVisual;
