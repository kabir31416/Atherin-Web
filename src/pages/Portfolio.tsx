import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import CTASection from "@/components/common/CTASection";
import PageHero from "@/components/common/PageHero";
import ProjectCard from "@/components/common/ProjectCard";
import Reveal from "@/components/common/Reveal";
import { projects } from "@/data/projects";
import { serviceCategories, services } from "@/data/services";
import { usePageMeta } from "@/hooks/use-page-meta";
import { cn } from "@/lib/utils";

const Portfolio = () => {
  usePageMeta({
    title: "Portfolio",
    description: "Websites, apps and software built by Atherin. Request case studies relevant to your industry and project.",
    path: "/portfolio",
  });

  const categories = useMemo(() => ["All", ...Array.from(new Set(projects.map((p) => p.category)))], []);
  const [active, setActive] = useState("All");
  const visible = active === "All" ? projects : projects.filter((p) => p.category === active);

  return (
    <>
      <PageHero
        eyebrow="Portfolio"
        title={
          <>
            Work that moves businesses forward<span className="text-ember-500">.</span>
          </>
        }
        description={
          projects.length > 0
            ? "A selection of websites, applications and systems we've designed, built and launched."
            : "Websites, applications and systems — designed, built and launched by Atherin. Ask us for examples relevant to your project."
        }
      />

      <section className="section border-t border-ink-900/[0.08] bg-white !pt-16" aria-label="Projects">
        <div className="container-site">
          {projects.length > 0 ? (
            <>
              {categories.length > 2 && (
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
                  {categories.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setActive(c)}
                      aria-pressed={active === c}
                      className={cn(
                        "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                        active === c ? "border-ink-900 bg-ink-900 text-white" : "border-ink-900/10 text-ink-700 hover:border-ink-900",
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
              <div className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2">
                {visible.map((p, i) => (
                  <Reveal key={p.slug} delay={(i % 2) * 90}>
                    <ProjectCard project={p} />
                  </Reveal>
                ))}
              </div>
            </>
          ) : (
            <div className="grid gap-10 lg:grid-cols-12">
              <Reveal className="lg:col-span-5">
                <h2 className="text-display-lg text-ink-900">Case studies, shared on request.</h2>
                <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                  Tell us about your idea and we'll share examples of our work that are relevant to your industry, scope and
                  budget.
                </p>
                <Button asChild variant="accent" size="lg" className="mt-8">
                  <Link to="/contact">
                    Request case studies <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </Reveal>
              <Reveal className="lg:col-span-7" delay={90}>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-silver-500">What we build</p>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {serviceCategories
                    .filter((c) => c.id !== "design-support")
                    .flatMap((c) => services.filter((s) => s.category === c.id))
                    .map((s) => (
                      <li key={s.slug}>
                        <Link
                          to={`/services#${s.slug}`}
                          className="group flex items-center gap-3 rounded-2xl border border-ink-900/[0.08] bg-paper-50 p-4 transition-colors hover:border-ink-900/30 hover:bg-white"
                        >
                          <s.icon className="h-4 w-4 text-ink-900" strokeWidth={1.6} aria-hidden="true" />
                          <span className="text-[15px] font-medium text-ink-900">{s.title}</span>
                          <ArrowRight className="ml-auto h-4 w-4 text-silver-500 transition-transform group-hover:translate-x-0.5 group-hover:text-ember-600" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                </ul>
              </Reveal>
            </div>
          )}
        </div>
      </section>

      <CTASection />
    </>
  );
};

export default Portfolio;
