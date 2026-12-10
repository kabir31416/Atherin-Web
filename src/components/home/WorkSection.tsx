import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ProjectCard from "@/components/common/ProjectCard";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { groupHue } from "@/lib/group-hue";
import { projects } from "@/data/projects";
import { serviceGroups } from "@/data/services";
import { cn } from "@/lib/utils";

/**
 * Interactive capability index (used until genuine projects are published):
 * hovering / focusing a discipline swaps the lit 3D preview. No invented work.
 */
const CapabilityIndex = () => {
  const [active, setActive] = useState(0);
  const g = serviceGroups[active];
  return (
    <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-14">
      <ul className="lg:col-span-7">
        {serviceGroups.map((item, i) => (
          <li key={item.id} className="border-t border-white/[0.08] last:border-b">
            <Link
              to={`/services#${item.id}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group flex items-center gap-5 py-6 sm:py-7"
            >
              <span className="w-8 font-mono text-xs text-mist-400">{item.index}</span>
              <img src={item.image} alt="" width={64} height={64} loading="lazy" decoding="async" className="h-12 w-12 object-contain lg:hidden" />
              <span
                className={cn(
                  "flex-1 font-display text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] transition-all duration-500 ease-out-expo sm:text-4xl lg:text-[2.6rem]",
                  i === active ? "translate-x-2 text-mist-100" : "text-mist-500 group-hover:text-mist-200",
                )}
              >
                {item.title}
              </span>
              <ArrowUpRight
                className={cn(
                  "h-6 w-6 shrink-0 transition-all duration-500",
                  i === active ? "rotate-0 text-flare-400" : "-rotate-45 text-mist-500",
                )}
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>

      {/* Preview stage (desktop) */}
      <div className="relative hidden lg:col-span-5 lg:block" aria-hidden="true">
        <div className="sticky top-28 overflow-hidden rounded-[28px] border border-white/[0.08] bg-night-800">
          <div className="bg-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_center,#000,transparent_75%)]" />
          <div
            className="absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full transition-[background] duration-700"
            style={{ background: `radial-gradient(closest-side, rgba(${groupHue[g.id]},0.34), transparent)` }}
          />
          <div className="relative aspect-[4/5]">
            {serviceGroups.map((item, i) => (
              <img
                key={item.id}
                src={item.image}
                alt=""
                width={640}
                height={640}
                loading="lazy"
                decoding="async"
                className={cn(
                  "absolute inset-0 m-auto h-[70%] w-[70%] object-contain drop-shadow-[0_40px_50px_rgba(0,0,0,0.65)] transition-all duration-700 ease-out-expo",
                  i === active ? "scale-100 opacity-100 blur-0" : "scale-90 opacity-0 blur-sm",
                )}
              />
            ))}
          </div>
          <div className="relative flex items-end justify-between gap-6 border-t border-white/[0.08] p-6">
            <p className="max-w-[28ch] text-[15px] leading-relaxed text-mist-300">{g.tagline}</p>
            <span className="font-mono text-[11px] text-mist-400">{g.index} / 06</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Editorial project showcase. Shows genuine projects from src/data/projects.ts;
 * while none are published, the capability index + an honest case-study request.
 */
const WorkSection = () => (
  <section className="section relative" aria-labelledby="work-title">
    <div className="container-site">
      <SectionHeading
        index="04"
        eyebrow="Portfolio"
        size="xl"
        title={
          <span id="work-title">
            {projects.length > 0 ? (
              <>
                Selected <em className="text-gradient-warm pr-1 font-serif font-normal italic">work.</em>
              </>
            ) : (
              <>
                What we <em className="text-gradient-warm pr-1 font-serif font-normal italic">build.</em>
              </>
            )}
          </span>
        }
        description={projects.length > 0 ? undefined : "Six disciplines we design, engineer and support — select one to explore."}
        action={
          projects.length > 0 && (
            <Button asChild variant="outline" size="lg">
              <Link to="/portfolio">
                View portfolio <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          )
        }
      />
      {projects.length > 0 ? (
        <div className="mt-16 space-y-24">
          {projects.slice(0, 3).map((p, i) => (
            <Reveal key={p.slug} delay={60}>
              <ProjectCard project={p} layout={i % 2 ? "reverse" : "editorial"} />
            </Reveal>
          ))}
        </div>
      ) : (
        <>
          <CapabilityIndex />
          <Reveal className="mt-14">
            <div className="spotlight flex flex-col gap-6 rounded-[28px] border border-white/[0.08] bg-night-700/60 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div className="relative z-[2]">
                <h3 className="text-2xl text-mist-100 sm:text-3xl">See examples relevant to your project.</h3>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-mist-300">
                  Tell us what you're planning and we'll share examples and case studies that match your industry, scope and goals.
                </p>
              </div>
              <Button asChild variant="default" size="lg" className="relative z-[2] shrink-0">
                <Link to="/contact?service=Something%20else">
                  Request case studies <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </>
      )}
    </div>
  </section>
);

export default WorkSection;
