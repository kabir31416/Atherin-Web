import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Hero used at the top of inner pages: grid backdrop, orbit ring, h1. */
const PageHero = ({ eyebrow, title, description, children, className }: PageHeroProps) => (
  <section className={cn("relative isolate overflow-hidden pb-16 pt-32 sm:pb-20 sm:pt-40", className)}>
    <div className="bg-grid mask-fade-y absolute inset-0 -z-10" aria-hidden="true" />
    <div
      className="absolute -right-40 -top-40 -z-10 h-[520px] w-[520px] rounded-full border border-ink-900/[0.07] sm:-right-24"
      aria-hidden="true"
    >
      <div className="absolute inset-12 rounded-full border border-dashed border-ink-900/[0.08]" />
      <div className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember-500 shadow-ember" />
    </div>
    <div className="container-site">
      <div className="max-w-4xl animate-fade-up">
        <span className="eyebrow">
          <span className="eyebrow-dot" aria-hidden="true" />
          {eyebrow}
        </span>
        <h1 className="mt-6 text-display-xl text-ink-900">{title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{description}</p>
        {children && <div className="mt-10">{children}</div>}
      </div>
    </div>
  </section>
);

export default PageHero;
