import type { ReactNode } from "react";
import NetworkBackdrop from "./NetworkBackdrop";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  children?: ReactNode;
  /** Optional pre-rendered 3D object from /public/3d */
  visual?: string;
  /** Glow colour behind the visual, "r,g,b" */
  hue?: string;
  className?: string;
}

/** Inner-page hero: drifting grid, network map, aura light, masked h1 reveal, optional 3D object. */
const PageHero = ({ eyebrow, title, description, children, visual, hue = "255,116,61", className }: PageHeroProps) => (
  <section className={cn("relative isolate overflow-hidden pb-16 pt-32 sm:pb-24 sm:pt-44", className)}>
    <div className="bg-grid grid-drift mask-fade-y absolute inset-0 -z-10" aria-hidden="true" />
    <NetworkBackdrop className="absolute inset-x-0 top-16 -z-10 h-[360px] w-full opacity-70 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
    <div
      className="orb -z-10 right-[-20%] top-[-30%] h-[60vmax] w-[60vmax]"
      style={{ ["--orb" as string]: `rgba(${hue},0.16)` }}
      aria-hidden="true"
    />
    <div className="absolute inset-x-0 bottom-0 -z-10 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent)]" aria-hidden="true" />
    <div className="container-site grid items-center gap-10 lg:grid-cols-12">
      <div className={cn(visual ? "lg:col-span-8" : "max-w-4xl lg:col-span-12")}>
        <span className="enter eyebrow">
          <span className="eyebrow-dot" aria-hidden="true" />
          {eyebrow}
        </span>
        <h1 className="mt-6 text-display-2xl font-semibold text-mist-100">
          <span className="line-mask">
            <span style={{ ["--d" as string]: "80ms" }}>{title}</span>
          </span>
        </h1>
        <p className="enter mt-7 max-w-2xl text-lg leading-relaxed text-mist-300" style={{ ["--d" as string]: "260ms" }}>
          {description}
        </p>
        {children && (
          <div className="enter mt-10" style={{ ["--d" as string]: "360ms" }}>
            {children}
          </div>
        )}
      </div>
      {visual && (
        <div className="enter relative hidden lg:col-span-4 lg:block" style={{ ["--d" as string]: "200ms" }} aria-hidden="true">
          <div className="absolute inset-[6%] rounded-full" style={{ background: `radial-gradient(closest-side, rgba(${hue},0.3), transparent)` }} />
          <img
            src={visual}
            alt=""
            width={640}
            height={640}
            decoding="async"
            className="relative mx-auto w-full max-w-[360px] animate-float object-contain drop-shadow-[0_40px_50px_rgba(0,0,0,0.6)]"
          />
        </div>
      )}
    </div>
  </section>
);

export default PageHero;
