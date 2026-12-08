import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import HeroVisual from "./HeroVisual";

const pillars = ["Websites", "Web apps", "Android & iOS", "Custom software", "Domains & hosting"];

const HeroSection = () => (
  <section className="relative isolate overflow-hidden pt-[calc(var(--header-h)+2rem)] lg:min-h-[100svh] lg:pt-[var(--header-h)]">
    {/* Backdrop: hairline grid + warm horizon glow */}
    <div className="bg-grid mask-fade-y absolute inset-0 -z-10" aria-hidden="true" />
    <div
      className="absolute -right-[20%] top-[10%] -z-10 h-[70vmax] w-[70vmax] rounded-full opacity-60 blur-3xl lg:right-[-10%]"
      style={{ background: "radial-gradient(circle, rgba(255,194,161,0.55), rgba(245,245,242,0) 60%)" }}
      aria-hidden="true"
    />

    <div className="container-site grid items-center gap-10 pb-16 lg:min-h-[calc(100svh-var(--header-h))] lg:grid-cols-12 lg:gap-6 lg:pb-10">
      <div className="lg:col-span-6 xl:col-span-6">
        <p className="eyebrow animate-fade-up">
          <span className="eyebrow-dot animate-pulse-dot" aria-hidden="true" />
          Software development &amp; digital technology
        </p>

        <h1 className="mt-7 animate-fade-up text-display-2xl text-ink-900 [animation-delay:80ms]">
          Build your <span className="text-ember-600">digital future</span>{" "}
          with Atherin<span className="text-ember-500">.</span>
        </h1>

        <p className="mt-8 max-w-xl animate-fade-up text-lg leading-relaxed text-muted-foreground [animation-delay:160ms] sm:text-xl">
          From powerful websites and mobile applications to custom software and digital infrastructure — we turn your
          ideas into scalable digital solutions.
        </p>

        <div className="mt-10 flex animate-fade-up flex-col gap-3 [animation-delay:240ms] sm:flex-row">
          <Button asChild variant="accent" size="xl">
            <Link to="/contact">
              Start Your Project
              <ArrowRight className="transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="xl">
            <Link to="/services">Explore Our Services</Link>
          </Button>
        </div>

        <ul className="mt-12 flex animate-fade-up flex-wrap gap-x-6 gap-y-3 [animation-delay:320ms]" aria-label="What we deliver">
          {pillars.map((p) => (
            <li key={p} className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-silver-500">
              <span className="h-1 w-1 rounded-full bg-ember-500" aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>
      </div>

      <div className="animate-fade-up [animation-delay:200ms] lg:col-span-6 xl:col-span-6">
        <HeroVisual />
      </div>
    </div>
  </section>
);

export default HeroSection;
