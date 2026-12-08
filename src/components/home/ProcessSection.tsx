import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { processSteps } from "@/data/process";

/** Six-step process with a connecting line that draws in on reveal. */
const ProcessSection = () => (
  <section className="section relative overflow-hidden bg-white" aria-labelledby="process-title">
    <div className="bg-grid absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]" aria-hidden="true" />
    <div className="container-site relative">
      <SectionHeading
        index="05"
        eyebrow="How we work"
        title={<span id="process-title">A clear path from idea to launch — and beyond.</span>}
        description="Six steps, the same every time, so you always know where your project stands."
      />

      <Reveal as="div" className="relative mt-16 lg:mt-24">
        {/* Desktop connector */}
        <svg className="trace absolute left-0 right-0 top-[22px] hidden h-2 w-full lg:block" viewBox="0 0 1000 8" preserveAspectRatio="none" aria-hidden="true">
          <line x1="40" y1="4" x2="960" y2="4" stroke="#C8C8C6" strokeWidth="1.5" style={{ ["--len" as string]: 920 }} />
          <line x1="40" y1="4" x2="960" y2="4" stroke="#E87532" strokeWidth="1.5" strokeDasharray="2 10" opacity="0.8" />
        </svg>

        <ol className="grid gap-0 lg:grid-cols-6">
          {processSteps.map((step, i) => (
            <li key={step.index} className="relative flex gap-5 pb-10 last:pb-0 lg:flex-col lg:gap-0 lg:px-3 lg:pb-0 lg:first:pl-0">
              {/* Mobile connector */}
              {i < processSteps.length - 1 && <span className="absolute bottom-0 left-[21px] top-12 w-px bg-silver-300 lg:hidden" aria-hidden="true" />}
              <span
                className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink-900/15 bg-white font-mono text-xs text-ink-900 shadow-soft transition-colors duration-700"
                style={{ transitionDelay: `${300 + i * 220}ms` }}
              >
                {step.index}
                {i === processSteps.length - 1 && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-ember-500 ring-2 ring-white" aria-hidden="true" />}
              </span>
              <div className="lg:mt-8">
                <h3 className="text-xl text-ink-900">{step.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground lg:text-sm">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>
    </div>
  </section>
);

export default ProcessSection;
