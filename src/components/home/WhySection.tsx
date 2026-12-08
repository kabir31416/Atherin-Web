import { Check, ShieldCheck } from "lucide-react";
import NetworkBackdrop from "@/components/common/NetworkBackdrop";
import Reveal from "@/components/common/Reveal";
import ScrubText from "@/components/common/ScrubText";
import { securityChecks, valueProps } from "@/data/process";

/** Scroll-scrubbed manifesto → five reasons + a "secure by design" console. */
const WhySection = () => (
  <section id="why-atherin" className="section relative isolate overflow-hidden" aria-labelledby="why-title">
    <div className="absolute inset-0 -z-20 bg-night-800" aria-hidden="true" />
    <div className="absolute inset-x-0 top-0 -z-10 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.12),transparent)]" aria-hidden="true" />
    <NetworkBackdrop className="absolute inset-x-0 top-0 -z-10 h-[55%] w-full opacity-80 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
    <div
      className="orb -z-10 bottom-[-20%] right-[-15%] h-[55vmax] w-[55vmax]"
      style={{ ["--orb" as string]: "rgba(143,107,255,0.14)", ["--orb-dur" as string]: "28s" }}
      aria-hidden="true"
    />

    <div className="container-site">
      <Reveal variant="blur">
        <span className="eyebrow">
          <span className="eyebrow-dot" aria-hidden="true" />
          <span className="text-mist-100">02</span>
          <span aria-hidden="true">/</span>
          Why Atherin
        </span>
      </Reveal>

      <ScrubText
        as="h2"
        id="why-title"
        className="mt-8 max-w-[22ch] font-display text-display-xl font-semibold"
        text="We don't ship templates. We engineer software around how your business actually works — secure, scalable and built to last."
        accent={["engineer", "secure", "scalable"]}
      />

      <div className="mt-20 grid gap-12 lg:mt-28 lg:grid-cols-12 lg:gap-16">
        <ol className="lg:col-span-7">
          {valueProps.map((v, i) => (
            <Reveal
              as="li"
              key={v.title}
              delay={i * 70}
              className="group relative grid grid-cols-[auto_1fr] gap-6 border-t border-white/[0.08] py-8 last:border-b sm:gap-12"
            >
              {/* Hover sweep */}
              <span
                className="pointer-events-none absolute inset-x-0 top-[-1px] h-px origin-left scale-x-0 bg-[linear-gradient(90deg,#FF743D,#FF4F9A,#8F6BFF)] transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
                aria-hidden="true"
              />
              <span className="font-display text-3xl font-semibold tabular-nums text-mist-500 transition-colors duration-500 group-hover:text-flare-400 sm:text-4xl">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-xl text-mist-100 transition-transform duration-500 ease-out-expo group-hover:translate-x-1 sm:text-[26px]">
                  {v.title}
                </h3>
                <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-mist-300">{v.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal className="lg:col-span-5" delay={120} variant="scale">
          <div className="border-aura relative overflow-hidden rounded-3xl bg-night-900/80 shadow-panel lg:sticky lg:top-28">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <span className="inline-flex items-center gap-2.5 text-sm font-medium text-mist-100">
                <ShieldCheck className="h-4 w-4 text-flare-400" aria-hidden="true" />
                Secure by design
              </span>
              <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mist-400">
                <span className="status-dot text-flare-500" aria-hidden="true" />
                Practices
              </span>
            </div>
            <div className="relative">
              <ul className="relative space-y-1 p-3">
                {securityChecks.map((c, i) => (
                  <li key={c.label} className="flex items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-white/[0.04]">
                    <span
                      className={
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border " +
                        (i % 2 ? "border-aura-violet/40 text-[#B9A4FF]" : "border-flare-500/40 text-flare-400")
                      }
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[15px] text-mist-100">{c.label}</span>
                      <span className="block font-mono text-[11px] text-mist-400">{c.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <span className="scan-line" aria-hidden="true" />
            </div>
            <p
              className="cipher border-t border-white/[0.08] px-6 py-4"
              data-cipher="7f3a·e91c·04bd·a27e·5c10·d8f2·3b6e·91a4·0e7d·c52f·8a1b·f46c"
              aria-hidden="true"
            />
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

export default WhySection;
