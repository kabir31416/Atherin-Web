import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import TechLogo from "@/components/common/TechLogo";
import { techGroups } from "@/data/tech";

/**
 * Hairline logo grid — restrained monochrome marks that warm to charcoal on
 * hover. 15 cells tile exactly at 3 and 5 columns.
 */
const TechStackSection = () => {
  const items = techGroups.flatMap((g) => g.items.map((name) => ({ name, group: g.group })));
  return (
    <section className="section" aria-labelledby="stack-title">
      <div className="container-site">
        <SectionHeading
          index="03"
          eyebrow="Technology"
          title={<span id="stack-title">Proven technology, chosen for the long run.</span>}
          description="We pick tools for reliability, security and maintainability — not trends."
        />
        <Reveal className="mt-14 lg:mt-20">
          <ul className="grid grid-cols-3 gap-px overflow-hidden rounded-[24px] border border-ink-900/[0.08] bg-ink-900/[0.08] lg:grid-cols-5">
            {items.map((t) => (
              <li
                key={t.name}
                className="group relative flex flex-col justify-between gap-6 bg-paper-50 p-4 transition-colors duration-300 hover:bg-white sm:p-6"
              >
                <TechLogo name={t.name} className="h-7 w-7 text-silver-400 transition-colors duration-300 group-hover:text-ink-900 sm:h-8 sm:w-8" />
                <span>
                  <span className="block text-[13px] font-medium text-ink-800 sm:text-[15px]">{t.name}</span>
                  <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-silver-500">{t.group}</span>
                </span>
                <span className="absolute right-4 top-4 h-1.5 w-1.5 rounded-full bg-ember-500 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
};

export default TechStackSection;
