import { useRef } from "react";
import { Compass, Lightbulb, Code2, type LucideIcon } from "lucide-react";
import Reveal from "@/components/common/Reveal";
import ScrubText from "@/components/common/ScrubText";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useScrollProgress } from "@/hooks/use-scroll-progress";

interface Pillar {
  title: string;
  icon: LucideIcon;
  rgb: string;
  text: string;
  /** Node position in the 400×400 diagram */
  at: [number, number];
}

const pillars: Pillar[] = [
  {
    title: "Design",
    icon: Compass,
    rgb: "255,79,154",
    text: "We start with the people who will use the product — their goals, habits and frustrations — and design flows that feel obvious.",
    at: [200, 52],
  },
  {
    title: "Engineering",
    icon: Code2,
    rgb: "143,107,255",
    text: "Designs become clean, tested, secure code on architecture chosen to grow with you, not to follow trends.",
    at: [328, 300],
  },
  {
    title: "Problem-solving",
    icon: Lightbulb,
    rgb: "255,116,61",
    text: "Every decision traces back to a business problem. When something is unclear, we ask, prototype and test before we build.",
    at: [72, 300],
  },
];

const centre: [number, number] = [200, 218];
const edge = (a: [number, number], b: [number, number]) => `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;

/** "Built by Curious Minds." — three disciplines as connected nodes around a core. */
const TeamPhilosophy = () => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, { start: 1, end: 0 });

  const ring = pillars.map((p, i) => edge(p.at, pillars[(i + 1) % pillars.length].at));
  const spokes = pillars.map((p) => edge(p.at, centre));

  return (
    <section className="section-dark section" aria-labelledby="philosophy-title">
      <div className="bg-grid absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_70%_50%,#000,transparent_70%)]" aria-hidden="true" />
      <div className="container-site grid items-center gap-16 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Reveal>
            <span className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              02 / How we think
            </span>
            <h2 id="philosophy-title" className="mt-6 text-display-xl font-semibold text-mist-100">
              Built by <em className="text-gradient pr-2 font-serif font-normal italic">curious</em>
              <br />
              minds.
            </h2>
          </Reveal>
          <ScrubText
            className="mt-10 font-display text-[clamp(1.35rem,2.4vw,2rem)] font-medium leading-[1.25] tracking-[-0.02em]"
            text="At Atherin, design, engineering and problem-solving are not separate departments. They are one conversation — from the first sketch to the last line of code, and long after launch."
            accent={["design,", "engineering", "problem-solving", "conversation"]}
          />
        </div>

        {/* Connected-nodes diagram */}
        <div ref={ref} className="relative mx-auto w-full max-w-[460px] lg:col-span-5 lg:col-start-8" aria-hidden="true">
          <div className="absolute inset-[18%] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(143,107,255,0.25), rgba(255,116,61,0.08) 60%, transparent)" }} />
          <svg viewBox="0 0 400 400" className="relative w-full overflow-visible">
            <circle cx={centre[0]} cy={centre[1]} r="150" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="2 6" />
            <circle cx={centre[0]} cy={centre[1]} r="96" fill="none" stroke="rgba(255,255,255,0.05)" />
            <g fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1">
              {ring.map((d, i) => (
                <path key={`r${i}`} d={d} />
              ))}
              {spokes.map((d, i) => (
                <path key={`s${i}`} d={d} strokeDasharray="3 5" />
              ))}
            </g>
            {!reduced &&
              [...ring, ...spokes].map((d, i) => (
                <circle key={`p${i}`} r="2.6" fill={`rgb(${pillars[i % 3].rgb})`}>
                  <animateMotion dur={`${4 + (i % 3) * 1.4}s`} begin={`${i * 0.6}s`} repeatCount="indefinite" path={d} />
                </circle>
              ))}
            {pillars.map((p, i) => (
              <g key={p.title}>
                <circle cx={p.at[0]} cy={p.at[1]} r="30" fill="#17171F" stroke={`rgba(${p.rgb},0.6)`} />
                <circle cx={p.at[0]} cy={p.at[1]} r="30" fill="none" stroke={`rgba(${p.rgb},0.5)`}>
                  {!reduced && (
                    <>
                      <animate attributeName="r" values="30;46;30" dur="3.6s" begin={`${i * 1.2}s`} repeatCount="indefinite" />
                      <animate attributeName="stroke-opacity" values="0.6;0;0.6" dur="3.6s" begin={`${i * 1.2}s`} repeatCount="indefinite" />
                    </>
                  )}
                </circle>
                <text x={p.at[0]} y={p.at[1] + (p.at[1] < 150 ? -44 : 54)} textAnchor="middle" className="fill-mist-200 font-mono text-[11px] uppercase tracking-[0.18em]">
                  {p.title}
                </text>
              </g>
            ))}
          </svg>
          {/* Icons over the SVG nodes */}
          {pillars.map(({ title, icon: Icon, rgb, at }) => (
            <span key={title} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${at[0] / 4}%`, top: `${at[1] / 4}%`, color: `rgb(${rgb})` }}>
              <Icon className="h-5 w-5" />
            </span>
          ))}
          <span className="absolute left-1/2 w-[38%] -translate-x-1/2 -translate-y-1/2" style={{ top: `${centre[1] / 4}%` }}>
            <img
              src="/3d/core.webp"
              alt=""
              width={1200}
              height={1200}
              loading="lazy"
              decoding="async"
              className="parallax w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.7)]"
              style={{ ["--depth" as string]: "-40px" }}
            />
          </span>
        </div>
      </div>

      <div className="container-site mt-20 lg:mt-28">
        <ul className="grid gap-px overflow-hidden rounded-[28px] border border-white/[0.07] bg-white/[0.07] md:grid-cols-3">
          {pillars.map(({ title, icon: Icon, rgb, text }, i) => (
            <li key={title} className="bg-night-800">
              <Reveal delay={i * 120} className="group h-full p-7 transition-colors duration-500 hover:bg-night-700 sm:p-9">
                <span className="flex items-center justify-between">
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-night-700 transition-transform duration-500 group-hover:-translate-y-0.5"
                    style={{ color: `rgb(${rgb})`, boxShadow: `0 10px 30px -12px rgba(${rgb},0.6)` }}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] text-mist-400">0{i + 1}</span>
                </span>
                <h3 className="mt-7 font-display text-2xl font-semibold tracking-[-0.02em] text-mist-100">{title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-mist-300">{text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default TeamPhilosophy;
