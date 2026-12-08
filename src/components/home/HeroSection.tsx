import { ArrowRight, ArrowUpRight, Lock, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Magnetic from "@/components/common/Magnetic";
import NetworkBackdrop from "@/components/common/NetworkBackdrop";
import { serviceGroups } from "@/data/services";
import { cn } from "@/lib/utils";
import HeroStage from "./HeroStage";

/** Minimal terminal: an illustrative deploy pipeline (not live data). */
const TerminalPanel = () => (
  <div className="glass-panel relative w-[260px] overflow-hidden rounded-2xl">
    <div className="flex items-center justify-between border-b border-black/[0.05] px-4 py-2.5">
      <span className="flex gap-1.5" aria-hidden="true">
        <span className="h-2 w-2 rounded-full bg-ink-900/15" />
        <span className="h-2 w-2 rounded-full bg-ink-900/15" />
        <span className="h-2 w-2 rounded-full bg-ember-500" />
      </span>
      <span className="font-mono text-[10px] text-silver-500">deploy — production</span>
    </div>
    <pre className="px-4 py-3 font-mono text-[11px] leading-[1.85] text-ink-700">
      <span className="text-silver-500">$</span> atherin deploy --prod{"\n"}
      <span className="text-ember">✓</span> build complete{"\n"}
      <span className="text-ember">✓</span> tests passed{"\n"}
      <span className="text-ember">✓</span> security checks{"\n"}
      <span className="text-ember">✓</span> TLS certificate{"\n"}
      <span className="inline-flex items-center gap-1.5 text-ink-900">
        <span className="status-dot text-ember-500" /> live
      </span>
    </pre>
    <span className="scan-line" aria-hidden="true" />
  </div>
);

const SecureChip = () => (
  <div className="glass-panel flex items-center gap-3 rounded-full py-2 pl-2 pr-4">
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-900 text-white">
      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
    <span className="leading-tight">
      <span className="block text-[12px] font-medium text-ink-900">Encrypted connection</span>
      <span className="block font-mono text-[10px] text-silver-500">SSL · HTTPS by default</span>
    </span>
  </div>
);

const DomainChip = () => (
  <div className="glass-panel flex w-[230px] items-center gap-2 rounded-2xl p-2.5">
    <Search className="ml-1 h-3.5 w-3.5 text-silver-500" aria-hidden="true" />
    <span className="font-mono text-[12px] text-ink-900">
      yourbrand<span className="text-ember">.com</span>
    </span>
    <span className="ml-auto rounded-lg bg-ink-900 px-2.5 py-1.5 text-[10px] font-medium text-white">Search</span>
  </div>
);

const HeroSection = () => (
  <section className="relative isolate overflow-hidden pt-[calc(var(--header-h)+1.5rem)] lg:pt-[calc(var(--header-h)+1rem)]">
    {/* Backdrop: technical grid, network map, soft warm light */}
    <div className="bg-grid mask-fade-y absolute inset-0 -z-10" aria-hidden="true" />
    <NetworkBackdrop className="absolute inset-x-0 top-[var(--header-h)] -z-10 h-[420px] w-full opacity-60 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
    <div
      className="absolute right-[-12%] top-[6%] -z-10 h-[62vmax] w-[62vmax] rounded-full opacity-70 blur-3xl"
      style={{ background: "radial-gradient(circle, rgba(232,117,50,0.16), rgba(247,247,245,0) 62%)" }}
      aria-hidden="true"
    />

    <div className="container-site">
      <div className="grid items-center gap-6 lg:min-h-[calc(100svh-var(--header-h)-9rem)] lg:grid-cols-12">
        <div className="relative z-10 lg:col-span-7">
          <p className="inline-flex animate-fade-up items-center gap-2.5 rounded-full border border-ink-900/10 bg-white/70 py-1.5 pl-2 pr-4 backdrop-blur">
            <span className="rounded-full bg-ink-900 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-white">Atherin</span>
            <span className="text-[13px] text-ink-700">Software &amp; digital technology company</span>
          </p>

          <h1 className="mt-8 max-w-[15ch] animate-fade-up text-display-hero text-ink-900 [animation-delay:80ms]">
            Engineering digital experiences that move businesses forward<span className="text-ember-500">.</span>
          </h1>

          <p className="mt-8 max-w-xl animate-fade-up text-lg leading-relaxed text-muted-foreground [animation-delay:160ms] sm:text-xl">
            From powerful digital products and custom software to reliable infrastructure, Atherin helps businesses transform
            ideas into meaningful technology.
          </p>

          <div className="mt-10 flex animate-fade-up flex-col gap-3 [animation-delay:240ms] sm:flex-row">
            <Magnetic className="flex">
              <Button asChild variant="accent" size="xl" className="w-full sm:w-auto">
                <Link to="/contact">
                  Start a Project
                  <ArrowRight className="transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
                </Link>
              </Button>
            </Magnetic>
            <Button asChild variant="outline" size="xl">
              <Link to="/services">Explore Our Solutions</Link>
            </Button>
          </div>
        </div>

        {/* 3D centerpiece + floating interface */}
        <div className="relative animate-fade-up [animation-delay:200ms] lg:col-span-5">
          <div className="relative mx-auto w-full max-w-[560px] lg:-mr-8 lg:ml-auto lg:w-[112%] lg:max-w-none xl:-mr-12">
            <HeroStage />
            <div className="absolute left-[2%] top-[8%] hidden scale-90 sm:block lg:left-[-6%] lg:scale-100" aria-hidden="true">
              <div className="animate-float">
                <TerminalPanel />
              </div>
            </div>
            <div className="absolute bottom-[14%] right-[4%] hidden sm:block lg:right-[12%]" aria-hidden="true">
              <div className="animate-float-late">
                <SecureChip />
              </div>
            </div>
            <div className="absolute bottom-[3%] left-[8%] hidden md:block" aria-hidden="true">
              <div className="animate-float">
                <DomainChip />
              </div>
            </div>
            <span className="absolute right-[8%] top-[4%] hidden font-mono text-[10px] uppercase tracking-[0.18em] text-silver-500 lg:block" aria-hidden="true">
              <span className="mr-2 inline-block h-px w-8 translate-y-[-3px] bg-silver-300" />
              24.36°N · 88.84°E
            </span>
          </div>
        </div>
      </div>

      {/* Service index — Finite-style editorial list */}
      <nav aria-label="Service groups" className="relative mt-10 animate-fade-up border-t border-ink-900/10 [animation-delay:320ms] lg:mt-4">
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {serviceGroups.map((g, i) => (
            <li key={g.id} className={i > 0 ? "lg:border-l lg:border-ink-900/10" : ""}>
              <Link
                to={`/services#${g.id}`}
                className={cn("group flex h-full items-start justify-between gap-2 py-5 pr-4 transition-colors lg:px-5", i === 0 && "lg:pl-0")}
              >
                <span>
                  <span className="block font-mono text-[10px] text-silver-500">{g.index}</span>
                  <span className="mt-1.5 block text-[14px] font-medium leading-snug text-ink-800 group-hover:text-ink-900">{g.title}</span>
                </span>
                <ArrowUpRight
                  className="mt-4 h-4 w-4 shrink-0 text-silver-400 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </section>
);

export default HeroSection;
