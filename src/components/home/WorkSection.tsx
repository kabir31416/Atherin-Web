import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ProjectCard from "@/components/common/ProjectCard";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { projects } from "@/data/projects";
import { serviceGroups } from "@/data/services";

/**
 * Editorial project showcase. Shows genuine projects from src/data/projects.ts;
 * while none are published, an honest request-a-case-study panel instead.
 */
const WorkSection = () => (
  <section className="section" aria-labelledby="work-title">
    <div className="container-site">
      <SectionHeading
        index="04"
        eyebrow="Portfolio"
        title={
          <span id="work-title">
            {projects.length > 0 ? "Selected work." : "Work that fits your goals."}
          </span>
        }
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
        <div className="mt-14 space-y-20">
          {projects.slice(0, 3).map((p, i) => (
            <Reveal key={p.slug} delay={60}>
              <ProjectCard project={p} layout={i % 2 ? "reverse" : "editorial"} />
            </Reveal>
          ))}
        </div>
      ) : (
        <Reveal className="mt-14">
          <div className="relative grid overflow-hidden rounded-[28px] border border-ink-900/[0.08] bg-white lg:grid-cols-2">
            <div className="relative z-10 flex flex-col justify-center p-8 sm:p-12">
              <h3 className="text-2xl text-ink-900 sm:text-3xl">See examples relevant to your project.</h3>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                Tell us what you're planning and we'll share examples and case studies that match your industry, scope and goals.
              </p>
              <div className="mt-8">
                <Button asChild variant="default" size="lg">
                  <Link to="/contact?service=Something%20else">
                    Request case studies <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative min-h-[260px] bg-paper-100">
              <div className="bg-grid absolute inset-0 opacity-80" aria-hidden="true" />
              <div className="absolute inset-0 grid grid-cols-3 place-items-center p-6" aria-hidden="true">
                {serviceGroups.map((g, i) => (
                  <img
                    key={g.id}
                    src={g.image}
                    alt=""
                    width={640}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    className="h-24 w-24 object-contain opacity-90 sm:h-32 sm:w-32"
                    style={{ transform: `translateY(${i % 2 ? 12 : -8}px)` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      )}
    </div>
  </section>
);

export default WorkSection;
