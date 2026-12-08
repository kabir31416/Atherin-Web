import { ArrowRight, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import CTASection from "@/components/common/CTASection";
import PageHero from "@/components/common/PageHero";
import Reveal from "@/components/common/Reveal";
import { serviceGroups, servicesInGroup } from "@/data/services";
import { site } from "@/data/site";
import { usePageMeta } from "@/hooks/use-page-meta";
import { cn } from "@/lib/utils";

const Services = () => {
  usePageMeta({
    title: "Services",
    description:
      "Software development, websites, web apps, WordPress, e-commerce, Android & iOS apps, domains, hosting, server management, business automation, ERP systems, UI/UX and support.",
    path: "/services",
  });

  return (
    <>
      <PageHero
        visual="/3d/modules.webp"
        eyebrow="Solutions"
        title={
          <>
            Everything you need to build, launch and <em className="text-gradient pr-1 font-serif font-normal italic">grow.</em>
          </>
        }
        description="Six disciplines delivered by one team that understands how every piece fits together — from the first line of code to the server it runs on."
      >
        <nav aria-label="Service groups" className="flex flex-wrap gap-2">
          {serviceGroups.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-night-700 px-4 py-2 text-sm font-medium text-mist-100 transition-colors hover:border-white/40"
            >
              <span className="font-mono text-[11px] text-mist-400">{g.index}</span>
              {g.title}
            </a>
          ))}
        </nav>
      </PageHero>

      {serviceGroups.map((group, gi) => {
        const items = servicesInGroup(group.id);
        return (
          <section
            key={group.id}
            id={group.id}
            className={cn("section border-t border-white/[0.08]", gi % 2 === 0 ? "bg-night-800" : "")}
            aria-labelledby={`${group.id}-title`}
          >
            <div className="container-site grid gap-12 lg:grid-cols-12 [&>*]:min-w-0">
              <Reveal className="lg:col-span-4">
                <div className="lg:sticky lg:top-28">
                  <span className="eyebrow">
                    <span className="eyebrow-dot" aria-hidden="true" />
                    <span className="text-mist-100">{group.index}</span> / Solution
                  </span>
                  <h2 id={`${group.id}-title`} className="mt-5 text-display-lg text-mist-100">
                    {group.title}
                  </h2>
                  <p className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground">{group.intro}</p>
                  <img
                    src={group.image}
                    alt={group.imageAlt}
                    width={640}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    className="mt-6 h-56 w-56 object-contain lg:-ml-4 lg:h-72 lg:w-72"
                  />
                </div>
              </Reveal>

              <div className="flex flex-col gap-5 lg:col-span-8">
                {items.map((service, i) => {
                  const Icon = service.icon;
                  return (
                    <Reveal key={service.slug} delay={i * 60}>
                      <article
                        id={service.slug}
                        className="surface group grid gap-8 p-7 transition-shadow duration-500 hover:shadow-lift sm:p-10 md:grid-cols-[1fr_220px]"
                      >
                        <div>
                          <div className="flex items-center gap-4">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-mist-100 transition-colors duration-500 group-hover:border-transparent group-hover:bg-flare-500 group-hover:text-night-900">
                              <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                            </span>
                            <h3 className="text-2xl text-mist-100">{service.title}</h3>
                          </div>
                          <p className="mt-6 text-base leading-relaxed text-muted-foreground">{service.description}</p>
                          <Button asChild variant="link" className="mt-6 h-auto whitespace-normal px-0 text-left">
                            <Link to={`/contact?service=${encodeURIComponent(service.title)}`}>
                              Discuss {service.title.toLowerCase()}
                              <ArrowRight className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                            </Link>
                          </Button>
                        </div>
                        <ul className="space-y-3 border-t border-white/[0.08] pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                          <li className="font-mono text-[11px] uppercase tracking-[0.18em] text-mist-400">Includes</li>
                          {service.deliverables.map((d) => (
                            <li key={d} className="flex items-start gap-2.5 text-[15px] text-mist-200">
                              <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-flare-400" aria-hidden="true" />
                              {d}
                            </li>
                          ))}
                        </ul>
                      </article>
                    </Reveal>
                  );
                })}
                {group.id === "cloud" && (
                  <Reveal>
                    <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-dashed border-white/15 p-7 sm:flex-row sm:items-center">
                      <p className="text-[15px] text-mist-200">Looking for hosting prices or to manage an existing service?</p>
                      <div className="flex flex-wrap gap-2">
                        <Button asChild size="sm">
                          <Link to="/pricing">Hosting plans</Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                          <a href={site.clientAreaUrl}>Client Area</a>
                        </Button>
                      </div>
                    </div>
                  </Reveal>
                )}
              </div>
            </div>
          </section>
        );
      })}

      <CTASection title="Not sure which service you need?" description="Describe your goal and we'll recommend the right approach, stack and next steps." />
    </>
  );
};

export default Services;
