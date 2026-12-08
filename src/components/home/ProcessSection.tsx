import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { processSteps } from "@/data/process";

/** Dark, space-inspired section: the delivery process as an orbital path. */
const ProcessSection = () => (
  <section className="px-3 sm:px-4" aria-labelledby="process-title">
    <div className="section-dark section rounded-[28px] sm:rounded-[36px]">
      <div className="starfield absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="absolute left-1/2 top-0 -z-10 h-[900px] w-[900px] -translate-x-1/2 -translate-y-[62%] rounded-full"
        style={{
          background: "radial-gradient(circle, #0B0B0D 64%, transparent 65%)",
          boxShadow: "0 30px 120px -10px rgba(240,86,29,0.35), 0 2px 0 rgba(255,140,90,0.45)",
        }}
        aria-hidden="true"
      />
      <div className="container-site">
        <SectionHeading
          index="06"
          eyebrow="How we work"
          tone="dark"
          align="center"
          title={<span id="process-title">From idea to launch — and beyond.</span>}
          description="A clear, collaborative process that keeps you informed at every step."
        />

        <ol className="relative mt-16 grid gap-4 md:grid-cols-5 md:gap-0 lg:mt-24">
          {/* Orbit path (desktop) */}
          <div className="absolute left-[10%] right-[10%] top-[22px] hidden h-px bg-gradient-to-r from-white/0 via-white/25 to-white/0 md:block" aria-hidden="true" />
          {processSteps.map((step, i) => (
            <Reveal as="li" key={step.index} delay={i * 90} className="relative flex gap-5 md:flex-col md:items-center md:gap-0 md:px-4 md:text-center">
              <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-ink-900 font-mono text-xs text-white">
                {step.index}
                {i === 0 && <span className="absolute -inset-1.5 animate-pulse-dot rounded-full border border-ember-500/60" aria-hidden="true" />}
              </span>
              <div className="pb-6 md:pb-0">
                <h3 className="text-xl text-white md:mt-8">{step.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-silver-300">{step.body}</p>
              </div>
              {i < processSteps.length - 1 && (
                <span className="absolute bottom-0 left-[21px] top-12 w-px bg-white/15 md:hidden" aria-hidden="true" />
              )}
            </Reveal>
          ))}
        </ol>
      </div>
    </div>
  </section>
);

export default ProcessSection;
