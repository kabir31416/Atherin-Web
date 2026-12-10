import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import TechLogo from "@/components/common/TechLogo";
import { techGroups } from "@/data/tech";
import { cn } from "@/lib/utils";

const all = techGroups.flatMap((g) => g.items);
const rowA = all.slice(0, 8);
const rowB = all.slice(8);

/** One marquee row; content is duplicated for a seamless loop (copy hidden from AT). */
const Row = ({ items, reverse }: { items: string[]; reverse?: boolean }) => (
  <div className="marquee-pause mask-fade-x overflow-hidden py-2">
    <div className={cn("marquee gap-4", reverse ? "animate-marquee-reverse" : "animate-marquee-slow")}>
      {[0, 1].map((copy) => (
        <ul key={copy} className="flex shrink-0 gap-4" aria-hidden={copy === 1 || undefined}>
          {items.map((name) => (
            <li
              key={name}
              className="spotlight group flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-night-700/60 px-6 py-5 transition-colors duration-500 hover:bg-night-700"
            >
              <TechLogo name={name} className="relative z-[2] h-8 w-8 text-mist-400 transition-colors duration-500 group-hover:text-mist-100" />
              <span className="relative z-[2] whitespace-nowrap font-display text-lg font-medium tracking-tight text-mist-200">{name}</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  </div>
);

/** Kinetic logo showcase + grouped index (the index is the accessible source of truth). */
const TechStackSection = () => (
  <section className="section relative overflow-hidden" aria-labelledby="stack-title">
    <div className="container-site">
      <SectionHeading
        index="03"
        eyebrow="Technology"
        title={
          <span id="stack-title">
            Proven technology, chosen for the <em className="text-gradient-cool pr-1 font-serif font-normal italic">long run.</em>
          </span>
        }
        description="We pick tools for reliability, security and maintainability — not trends."
      />
    </div>

    <Reveal className="mt-14 space-y-2 lg:mt-20" aria-hidden="true">
      <Row items={rowA} />
      <Row items={rowB} reverse />
    </Reveal>

    <div className="container-site">
      <Reveal className="mt-14 grid gap-px overflow-hidden rounded-[24px] border border-white/[0.07] bg-white/[0.07] sm:grid-cols-3 lg:mt-20">
        {techGroups.map((g, i) => (
          <div key={g.group} className="bg-night-900 p-6 sm:p-8">
            <div className="flex items-baseline justify-between">
              <h3 className="text-lg text-mist-100">{g.group}</h3>
              <span className="font-mono text-[11px] text-mist-400">
                {String(i + 1).padStart(2, "0")} · {g.items.length}
              </span>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
              {g.items.map((name) => (
                <li key={name} className="font-mono text-[12px] text-mist-300">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Reveal>
    </div>
  </section>
);

export default TechStackSection;
