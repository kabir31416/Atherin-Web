import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ProjectCard from "@/components/common/ProjectCard";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { projects } from "@/data/projects";

/**
 * Featured projects. Shows real projects from src/data/projects.ts;
 * while none are published, shows an honest request-a-case-study band.
 */
const WorkSection = () => (
  <section className="section bg-white" aria-labelledby="work-title">
    <div className="container-site">
      <SectionHeading
        index="04"
        eyebrow="Selected work"
        title={
          <span id="work-title">
            {projects.length > 0 ? "Products we've helped bring to life." : "Our work, matched to your goals."}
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
        <div className="mt-14 grid gap-x-6 gap-y-14 md:grid-cols-2">
          {projects.slice(0, 4).map((p, i) => (
            <Reveal key={p.slug} delay={(i % 2) * 90}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      ) : (
        <Reveal className="mt-14">
          <div className="relative overflow-hidden rounded-3xl border border-ink-900/[0.08] bg-paper-100 p-8 sm:p-12">
            <div className="bg-grid absolute inset-0 opacity-70 [mask-image:linear-gradient(90deg,transparent,#000)]" aria-hidden="true" />
            <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <h3 className="text-2xl text-ink-900 sm:text-3xl">Want to see work relevant to your project?</h3>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                  Tell us what you're planning and we'll share examples and case studies that match your industry and goals.
                </p>
              </div>
              <Button asChild variant="default" size="lg">
                <Link to="/contact">
                  Request case studies <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>
      )}
    </div>
  </section>
);

export default WorkSection;
