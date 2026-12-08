import { useCallback, useRef } from "react";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { processSteps } from "@/data/process";
import { useScrollProgress } from "@/hooks/use-scroll-progress";

/**
 * Sticky heading + vertical timeline. A gradient line fills as the list
 * scrolls through the viewport; each step lights up when the line reaches it.
 */
const ProcessSection = () => {
  const listRef = useRef<HTMLOListElement>(null);

  const onProgress = useCallback((p: number) => {
    const list = listRef.current;
    if (!list) return;
    const reach = p * list.offsetHeight;
    list.querySelectorAll<HTMLLIElement>(":scope > li").forEach((li) => {
      li.classList.toggle("is-active", reach >= li.offsetTop + 8);
    });
  }, []);
  useScrollProgress(listRef, { start: 0.7, end: 0.7, onProgress });

  return (
    <section className="section relative overflow-hidden" aria-labelledby="process-title">
      <div className="bg-grid absolute inset-0 -z-10 opacity-50 [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]" aria-hidden="true" />
      <div
        className="orb -z-10 left-[-20%] top-[20%] h-[50vmax] w-[50vmax]"
        style={{ ["--orb" as string]: "rgba(255,116,61,0.12)", ["--orb-dur" as string]: "24s" }}
        aria-hidden="true"
      />
      <div className="container-site grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionHeading
              index="05"
              eyebrow="How we work"
              size="xl"
              title={
                <span id="process-title">
                  From idea to launch <em className="text-gradient pr-1 font-serif font-normal italic">— and beyond.</em>
                </span>
              }
              description="Six steps, the same every time, so you always know where your project stands."
            />
          </div>
        </div>

        <ol ref={listRef} className="relative lg:col-span-7">
          {/* Track + scroll-filled gradient line */}
          <span className="absolute bottom-6 left-[27px] top-6 w-px bg-white/[0.08]" aria-hidden="true" />
          <span
            className="absolute bottom-6 left-[27px] top-6 w-px origin-top bg-[linear-gradient(180deg,#FF743D,#FF4F9A,#8F6BFF)] shadow-[0_0_12px_rgba(255,116,61,0.6)]"
            style={{ transform: "scaleY(var(--p, 0))" }}
            aria-hidden="true"
          />
          {processSteps.map((step, i) => (
            <li key={step.index} className="process-step group relative grid grid-cols-[56px_1fr] gap-6 pb-14 last:pb-0 sm:gap-8">
              <span className="process-node relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-night-800 font-mono text-xs text-mist-400 transition-all duration-700">
                {step.index}
              </span>
              <Reveal delay={i * 40} className="pt-2">
                <h3 className="process-title text-2xl text-mist-500 transition-colors duration-700 sm:text-[32px]">{step.title}</h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-mist-300">{step.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default ProcessSection;
