import { useRef, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import NetworkBackdrop from "@/components/common/NetworkBackdrop";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { accentRgb, team } from "@/data/team";
import { cn } from "@/lib/utils";

/**
 * Portrait constellation: four portraits in different organic frames, linked by
 * hairline connections, each drifting at its own parallax depth.
 * Positions are % of the stage; frames are decorative (names appear below).
 */
const constellation = [
  { m: 0, pos: "left-[4%] top-[6%] w-[44%]", shape: "aspect-[4/5] rounded-t-[999px] rounded-b-[28px]", depth: "lg:[--depth:-70px]", delay: 260 },
  { m: 2, pos: "right-[2%] top-0 w-[34%]", shape: "aspect-square rounded-full", depth: "lg:[--depth:-130px]", delay: 380 },
  { m: 1, pos: "right-[8%] top-[42%] w-[40%]", shape: "aspect-[4/5] rounded-[28px]", depth: "lg:[--depth:-30px]", delay: 480 },
  { m: 4, pos: "left-[16%] top-[64%] w-[28%]", shape: "aspect-[3/4] rounded-[999px]", depth: "lg:[--depth:-100px]", delay: 580 },
] as const;

/** Connections between frame centres (stage viewBox 100×100); frames sit on top, so only the gaps show */
const links = ["M26 31 L81 16", "M81 16 L72 65", "M26 31 L30 81", "M30 81 L72 65", "M26 31 L72 65"];
/** Glowing junctions on the visible stretches of those links */
const nodes: [number, number, string][] = [
  [53.5, 23.5, accentRgb.orange],
  [77, 38, accentRgb.pink],
  [49.5, 48, accentRgb.violet],
  [50, 74, accentRgb.blue],
];

const particles = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  top: `${(i * 53 + 11) % 100}%`,
  size: 2 + (i % 3),
  dur: `${9 + (i % 5) * 2}s`,
  delay: `${-i * 1.3}s`,
}));

const TeamHero = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  useScrollProgress(stageRef, { start: 0.9, end: 0 });

  return (
    <section className="relative isolate overflow-hidden pb-20 pt-32 sm:pb-28 sm:pt-40" aria-labelledby="team-title">
      {/* Atmosphere */}
      <div className="bg-grid grid-drift mask-fade-y absolute inset-0 -z-10" aria-hidden="true" />
      <NetworkBackdrop className="absolute inset-x-0 top-24 -z-10 h-[420px] w-full opacity-60 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
      <div className="orb -z-10 left-[-25%] top-[-20%] h-[60vmax] w-[60vmax]" style={{ ["--orb" as string]: "rgba(143,107,255,0.18)" }} aria-hidden="true" />
      <div
        className="orb -z-10 bottom-[-35%] right-[-15%] h-[50vmax] w-[50vmax]"
        style={{ ["--orb" as string]: "rgba(255,116,61,0.13)", ["--orb-dur" as string]: "28s" }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        {particles.map((p, i) => (
          <span
            key={i}
            className="team-particle"
            style={{ left: p.left, top: p.top, width: p.size, height: p.size, animationDuration: p.dur, animationDelay: p.delay } as CSSProperties}
          />
        ))}
      </div>

      <div className="container-site grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <span className="enter eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Our team
          </span>
          <h1 id="team-title" className="mt-7 font-display text-[clamp(3.1rem,8.6vw,8.4rem)] font-semibold leading-[0.9] tracking-[-0.05em] text-mist-100">
            <span className="line-mask">
              <span style={{ ["--d" as string]: "60ms" }}>
                The <em className="text-gradient pr-[0.08em] font-serif font-normal italic">Minds</em>
              </span>
            </span>
            <span className="line-mask">
              <span style={{ ["--d" as string]: "160ms" }}>Behind</span>
            </span>
            <span className="line-mask">
              <span style={{ ["--d" as string]: "260ms" }}>
                Atherin<span className="text-flare-500">.</span>
              </span>
            </span>
          </h1>
          <p className="enter mt-8 max-w-xl text-lg leading-relaxed text-mist-300" style={{ ["--d" as string]: "420ms" }}>
            Meet the people combining creativity, engineering, and technology to build meaningful digital experiences.
          </p>
          <div className="enter mt-10 flex flex-col gap-3 sm:flex-row" style={{ ["--d" as string]: "520ms" }}>
            <Button asChild variant="accent" size="lg">
              <a href="#people">
                Meet the team
                <ArrowDown aria-hidden="true" />
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/contact">
                Start a Project
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Portrait constellation */}
        <div ref={stageRef} className="relative mx-auto aspect-[10/11] w-full max-w-[520px] lg:col-span-5 lg:max-w-none" aria-hidden="true">
          <div className="absolute inset-[12%] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(143,107,255,0.22), transparent)" }} />
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
            {links.map((d, i) => (
              <path key={i} d={d} className="team-link" stroke="rgba(255,255,255,0.16)" strokeWidth="0.25" fill="none" vectorEffect="non-scaling-stroke" strokeDasharray="2 3" />
            ))}
          </svg>
          {constellation.map(({ m, pos, shape, depth, delay }) => {
            const member = team[m];
            return (
              <div key={member.id} className={cn("parallax absolute [--depth:-24px]", pos, depth)}>
                <div className="enter h-full w-full" style={{ ["--d" as string]: `${delay}ms` }}>
                  <div
                    className={cn("relative overflow-hidden border border-white/10 bg-night-700 shadow-lift", shape)}
                  >
                    <img
                      src={member.image.srcSm}
                      alt=""
                      width={480}
                      height={600}
                      decoding="async"
                      fetchPriority={m === 0 ? "high" : "auto"}
                      className="h-full w-full object-cover grayscale-[0.85] contrast-[1.05]"
                      style={{ objectPosition: member.image.position }}
                    />
                    <div className="absolute inset-0" style={{ background: `linear-gradient(160deg, rgba(${accentRgb[member.accent]},0.28), transparent 55%)`, mixBlendMode: "screen" }} />
                  </div>
                </div>
              </div>
            );
          })}
          {nodes.map(([x, y, rgb], i) => (
            <span
              key={i}
              className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ left: `${x}%`, top: `${y}%`, background: `rgb(${rgb})`, boxShadow: `0 0 0 5px rgba(${rgb},0.15), 0 0 18px rgba(${rgb},0.8)` }}
            />
          ))}
          <img
            src="/3d/core.webp"
            alt=""
            width={1200}
            height={1200}
            decoding="async"
            className="parallax absolute bottom-[-2%] left-[-8%] w-[24%] drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)] [--depth:-40px] lg:[--depth:-160px]"
          />
        </div>
      </div>

      {/* Alternate line as a slow marquee band */}
      <div className="mask-fade-x relative mt-20 overflow-hidden border-y border-white/[0.06] py-5 sm:mt-28" aria-hidden="true">
        <div className="marquee animate-marquee-slow">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {["Different minds", "One vision", "Design", "Engineering", "Problem solving", "Different minds", "One vision", "Curiosity"].map((w, i) => (
                <span key={i} className="flex items-center font-display text-[clamp(1.8rem,4vw,3.5rem)] font-semibold uppercase tracking-[-0.03em]">
                  <span className={i % 2 ? "text-outline" : "text-mist-200"}>{w}</span>
                  <span className="mx-8 inline-block h-2 w-2 rotate-45 bg-flare-500" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamHero;
