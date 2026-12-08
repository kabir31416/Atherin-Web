import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { valueProps } from "@/data/process";

const WhySection = () => (
  <section id="why-atherin" className="section" aria-labelledby="why-title">
    <div className="container-site grid gap-14 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-32">
          <SectionHeading
            index="03"
            eyebrow="Why Atherin"
            title={<span id="why-title">A partner that sees the whole picture.</span>}
            description="Most projects need more than code. We bring design, engineering and infrastructure together, so every part of your product works as one."
          />
        </div>
      </div>
      <ol className="lg:col-span-7">
        {valueProps.map((v, i) => (
          <Reveal as="li" key={v.title} delay={i * 70} className="group grid grid-cols-[auto_1fr] gap-6 border-t border-ink-900/10 py-8 last:border-b sm:gap-10 sm:py-10">
            <span className="font-mono text-sm text-silver-500 transition-colors group-hover:text-ember">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="text-2xl text-ink-900 sm:text-[28px]">{v.title}</h3>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted-foreground sm:text-base">{v.body}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </div>
  </section>
);

export default WhySection;
