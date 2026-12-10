import { useRef } from "react";
import { ArrowRight, ArrowUpRight, Lock, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Magnetic from "@/components/common/Magnetic";
import NetworkBackdrop from "@/components/common/NetworkBackdrop";
import { serviceGroups } from "@/data/services";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { cn } from "@/lib/utils";
import HeroStage from "./HeroStage";

/** Minimal terminal: an illustrative deploy pipeline (not live data). */
const TerminalPanel = () => (
  <div className="glass-panel relative w-[260px] overflow-hidden rounded-2xl">
    <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
      <span className="flex gap-1.5" aria-hidden="true">
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-flare-500 shadow-[0_0_8px_#FF743D]" />
      </span>
      <span className="font-mono text-[10px] text-mist-400">deploy — production</span>
    </div>
    <pre className="px-4 py-3 font-mono text-[11px] leading-[1.85] text-mist-300">
      <span className="text-mist-500">$</span> atherin deploy --prod{"\n"}
      <span className="text-flare-400">✓</span> build complete{"\n"}
      <span className="text-flare-400">✓</span> tests passed{"\n"}
      <span className="text-[#B9A4FF]">✓</span> security checks{"\n"}
      <span className="text-[#B9A4FF]">✓</span> TLS certificate{"\n"}
      <span className="inline-flex items-center gap-1.5 text-mist-100">
        <span className="status-dot text-flare-500" /> live
      </span>
    </pre>
    <span className="scan-line" aria-hidden="true" />
  </div>
);

const SecureChip = () => (
  <div className="glass-panel flex items-center gap-3 rounded-full py-2 pl-2 pr-4">
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[linear-gradient(135deg,#FF743D,#8F6BFF)] text-night-900">
      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
    <span className="leading-tight">
      <span className="block text-[12px] font-medium text-mist-100">Encrypted connection</span>
      <span className="block font-mono text-[10px] text-mist-400">SSL · HTTPS by default</span>
    </span>
  </div>
);

const DomainChip = () => (
  <div className="glass-panel flex w-[230px] items-center gap-2 rounded-2xl p-2.5">
    <Search className="ml-1 h-3.5 w-3.5 text-mist-400" aria-hidden="true" />
    <span className="font-mono text-[12px] text-mist-100">
      yourbrand<span className="text-flare-400">.com</span>
    </span>
    <span className="ml-auto rounded-lg bg-mist-100 px-2.5 py-1.5 text-[10px] font-medium text-night-900">Search</span>
  </div>
);

const HeroSection = () => {
  const ref = useRef<HTMLElement>(null);
  // 0 at the top of the page → 1 when the hero has scrolled away
  useScrollProgress(ref, { start: 0, end: 0 });

  return (
    <section ref={ref} className="relative isolate overflow-hidden pt-[calc(var(--header-h)+2rem)] lg:pt-[calc(var(--header-h)+1.5rem)]">
      {/* ---- Atmosphere ---- */}
      <div className="bg-grid grid-drift mask-fade-y absolute inset-0 -z-20 opacity-80" aria-hidden="true" />
      <div
        className="orb -z-10 right-[-18%] top-[-12%] h-[70vmax] w-[70vmax]"
        style={{ ["--orb" as string]: "rgba(255,116,61,0.22)", ["--orb-x" as string]: "-5%", ["--orb-y" as string]: "6%" }}
        aria-hidden="true"
      />
      <div
        className="orb -z-10 left-[-25%] top-[30%] h-[60vmax] w-[60vmax]"
        style={{ ["--orb" as string]: "rgba(143,107,255,0.2)", ["--orb-dur" as string]: "26s", ["--orb-x" as string]: "8%" }}
        aria-hidden="true"
      />
      <div
        className="orb -z-10 right-[20%] top-[40%] h-[28vmax] w-[28vmax]"
        style={{ ["--orb" as string]: "rgba(255,79,154,0.16)", ["--orb-dur" as string]: "18s" }}
        aria-hidden="true"
      />
      <NetworkBackdrop className="absolute inset-x-0 bottom-0 -z-10 h-[46%] w-full opacity-70 [mask-image:linear-gradient(to_top,#000,transparent)]" />
      {/* Horizon line */}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-px bg-[linear-gradient(90deg,transparent,rgba(255,116,61,0.5),rgba(143,107,255,0.5),transparent)]" aria-hidden="true" />

      <div className="container-site relative">
        {/* Desktop: 3D centerpiece sits behind the type, top-right */}
        <div
          className="parallax pointer-events-none absolute right-[-10%] top-[-8%] hidden w-[min(52vw,760px)] lg:block xl:right-[-7%]"
          style={{ ["--depth" as string]: "180px", ["--shrink" as string]: "0.12" }}
          aria-hidden="true"
        >
          <div className="enter" style={{ ["--d" as string]: "300ms" }}>
            <HeroStage />
          </div>
        </div>

        {/* Top meta row */}
        <div className="enter relative z-10 flex items-center justify-between gap-4" style={{ ["--d" as string]: "60ms" }}>
          <p className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-2 pr-4 backdrop-blur">
            <span className="rounded-full bg-mist-100 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-night-900">Atherin</span>
            <span className="text-[13px] text-mist-300">Software &amp; digital technology company</span>
          </p>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-mist-400 md:block" aria-hidden="true">
            <span className="mr-2 inline-block h-px w-8 translate-y-[-3px] bg-white/20" />
            24.36°N · 88.84°E
          </span>
        </div>

        {/* Headline */}
        <h1
          className="parallax relative z-10 mt-10 font-display text-display-mega font-extrabold uppercase text-mist-100 sm:mt-14 lg:mt-20"
          style={{ ["--depth" as string]: "60px" }}
        >
          <span className="line-mask">
            <span style={{ ["--d" as string]: "120ms" }}>We build</span>
          </span>
          <span className="line-mask">
            <span style={{ ["--d" as string]: "260ms" }}>
              <span className="text-gradient pr-[0.04em]">What&rsquo;s next.</span>
            </span>
          </span>
        </h1>

        {/* Mobile / tablet: 3D poster in flow */}
        <div className="pointer-events-none relative -mx-6 -mt-4 mb-2 max-w-[520px] sm:mx-auto lg:hidden" aria-hidden="true">
          <div className="enter" style={{ ["--d" as string]: "300ms" }}>
            <HeroStage interactive={false} />
          </div>
        </div>

        <div className="relative z-10 mt-4 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="enter font-display text-[1.65rem] font-medium leading-[1.15] tracking-[-0.025em] text-mist-100 sm:text-[2.1rem]" style={{ ["--d" as string]: "420ms" }}>
              Engineering the <em className="text-gradient-warm pr-1 font-serif text-[1.12em] font-normal italic">future</em> of digital
              experiences.
            </p>
            <p className="enter mt-5 max-w-xl text-base leading-relaxed text-mist-300 sm:text-lg" style={{ ["--d" as string]: "500ms" }}>
              From powerful digital products and custom software to reliable infrastructure, Atherin helps businesses transform
              ideas into meaningful technology.
            </p>

            <div className="enter mt-9 flex flex-col gap-3 sm:flex-row" style={{ ["--d" as string]: "580ms" }}>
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

          {/* Floating interface panels */}
          <div className="relative hidden h-[220px] sm:block lg:col-span-6" aria-hidden="true">
            <div className="enter absolute right-[38%] top-0 lg:right-[44%]" style={{ ["--d" as string]: "700ms" }}>
              <div className="animate-float">
                <TerminalPanel />
              </div>
            </div>
            <div className="enter absolute right-0 top-[18%]" style={{ ["--d" as string]: "820ms" }}>
              <div className="animate-float-late">
                <SecureChip />
              </div>
            </div>
            <div className="enter absolute bottom-0 right-[6%]" style={{ ["--d" as string]: "900ms" }}>
              <div className="animate-float">
                <DomainChip />
              </div>
            </div>
          </div>
        </div>

        {/* Service index */}
        <nav aria-label="Service groups" className="enter relative z-10 mt-16 border-t border-white/[0.08] lg:mt-20" style={{ ["--d" as string]: "760ms" }}>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
            {serviceGroups.map((g, i) => (
              <li key={g.id} className={i > 0 ? "lg:border-l lg:border-white/[0.08]" : ""}>
                <Link
                  to={`/services#${g.id}`}
                  className={cn("group flex h-full items-start justify-between gap-2 py-5 pr-4 transition-colors lg:px-5", i === 0 && "lg:pl-0")}
                >
                  <span>
                    <span className="block font-mono text-[10px] text-mist-400">{g.index}</span>
                    <span className="mt-1.5 block text-[14px] font-medium leading-snug text-mist-300 transition-colors group-hover:text-mist-100">
                      {g.title}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="mt-4 h-4 w-4 shrink-0 text-mist-500 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-flare-400"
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
};

export default HeroSection;
