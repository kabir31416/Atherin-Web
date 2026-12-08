import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import TechBadge from "@/components/common/TechBadge";
import { techGroups } from "@/data/tech";

const TechStackSection = () => (
  <section className="section" aria-labelledby="stack-title">
    <div className="container-site">
      <SectionHeading
        index="05"
        eyebrow="Technology"
        title={<span id="stack-title">Modern, proven technology.</span>}
        description="We choose tools for reliability and long-term maintainability — not trends."
      />
      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {techGroups.map((g, i) => (
          <Reveal key={g.group} delay={i * 70} className="surface flex flex-col p-7">
            <div className="flex items-center justify-between">
              <h3 className="text-lg text-ink-900">{g.group}</h3>
              <span className="font-mono text-[11px] text-silver-500">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {g.items.map((t) => (
                <TechBadge key={t} label={t} />
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default TechStackSection;
