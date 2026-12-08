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
  className?: string;
}

/** Inner-page hero: technical grid, faint network map, h1, optional 3D object. */
const PageHero = ({ eyebrow, title, description, children, visual, className }: PageHeroProps) => (
  <section className={cn("relative isolate overflow-hidden pb-16 pt-32 sm:pb-20 sm:pt-40", className)}>
    <div className="bg-grid mask-fade-y absolute inset-0 -z-10" aria-hidden="true" />
    <NetworkBackdrop className="absolute inset-x-0 top-16 -z-10 h-[360px] w-full opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
    <div className="container-site grid items-center gap-10 lg:grid-cols-12">
      <div className={cn("animate-fade-up", visual ? "lg:col-span-8" : "max-w-4xl lg:col-span-12")}>
        <span className="eyebrow">
          <span className="eyebrow-dot" aria-hidden="true" />
          {eyebrow}
        </span>
        <h1 className="mt-6 text-display-xl text-ink-900">{title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{description}</p>
        {children && <div className="mt-10">{children}</div>}
      </div>
      {visual && (
        <div className="relative hidden animate-fade-up [animation-delay:150ms] lg:col-span-4 lg:block" aria-hidden="true">
          <div
            className="absolute inset-[12%] rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(232,117,50,0.18), transparent 65%)" }}
          />
          <img src={visual} alt="" width={640} height={640} decoding="async" className="relative mx-auto w-full max-w-[340px] animate-float object-contain" />
        </div>
      )}
    </div>
  </section>
);

export default PageHero;
