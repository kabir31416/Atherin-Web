import { Check, ShieldCheck } from "lucide-react";
import NetworkBackdrop from "@/components/common/NetworkBackdrop";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { securityChecks, valueProps } from "@/data/process";

/** Charcoal section: five reasons + a "secure by design" console. */
const WhySection = () => (
  <section id="why-atherin" className="px-3 sm:px-4" aria-labelledby="why-title">
    <div className="section-dark section rounded-[28px] sm:rounded-[36px]">
      <NetworkBackdrop tone="dark" className="absolute inset-x-0 top-0 -z-10 h-[60%] w-full opacity-70 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
      <div className="container-site">
        <SectionHeading
          index="02"
          eyebrow="Why Atherin"
          tone="dark"
          title={<span id="why-title">Engineering you can build a business on.</span>}
          description="We combine product thinking, solid engineering and reliable infrastructure — with security considered from the first line of code."
        />

        <div className="mt-16 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          <ol className="lg:col-span-7">
            {valueProps.map((v, i) => (
              <Reveal
                as="li"
                key={v.title}
                delay={i * 60}
                className="group grid grid-cols-[auto_1fr] gap-6 border-t border-white/10 py-7 last:border-b sm:gap-10"
              >
                <span className="font-mono text-sm text-silver-400 transition-colors duration-300 group-hover:text-ember-400">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-xl text-white sm:text-2xl">{v.title}</h3>
                  <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-silver-300">{v.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal className="lg:col-span-5" delay={120}>
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] lg:sticky lg:top-28">
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-white">
                  <ShieldCheck className="h-4 w-4 text-ember-400" aria-hidden="true" />
                  Secure by design
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-silver-400">
                  <span className="status-dot text-ember-500" aria-hidden="true" />
                  Practices
                </span>
              </div>
              <div className="relative">
                <ul className="relative space-y-1 p-3">
                  {securityChecks.map((c) => (
                    <li key={c.label} className="flex items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-white/[0.04]">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ember-500/40 text-ember-400">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[15px] text-white">{c.label}</span>
                        <span className="block font-mono text-[11px] text-silver-400">{c.detail}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <span className="scan-line" aria-hidden="true" />
              </div>
              <p
                className="cipher border-t border-white/10 px-6 py-4"
                data-cipher="7f3a·e91c·04bd·a27e·5c10·d8f2·3b6e·91a4·0e7d·c52f·8a1b·f46c"
                aria-hidden="true"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  </section>
);

export default WhySection;
