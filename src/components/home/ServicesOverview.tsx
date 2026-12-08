import { ArrowRight, Globe2, Server } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import ServiceCard from "@/components/common/ServiceCard";
import { featuredServiceSlugs, services } from "@/data/services";

const ServicesOverview = () => {
  const featured = featuredServiceSlugs
    .map((slug) => services.find((s) => s.slug === slug))
    .filter((s): s is (typeof services)[number] => Boolean(s));

  return (
    <section id="services" className="section bg-white" aria-labelledby="services-title">
      <div className="container-site">
        <SectionHeading
          index="02"
          eyebrow="Services"
          title={<span id="services-title">Complete digital solutions, under one roof.</span>}
          description="Whatever you're building, we cover the full journey — design, development, infrastructure and long-term support."
          action={
            <Button asChild variant="outline" size="lg">
              <Link to="/services">
                All {services.length} services
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          }
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {featured.map((service, i) => (
            <Reveal key={service.slug} delay={(i % 3) * 80} className="h-full">
              <ServiceCard service={service} index={i} />
            </Reveal>
          ))}
        </div>

        {/* Infrastructure band */}
        <Reveal className="mt-5">
          <div className="section-dark flex flex-col gap-8 rounded-3xl p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="starfield absolute inset-0 -z-10 opacity-60" aria-hidden="true" />
            <div
              className="absolute -right-24 top-1/2 -z-10 h-80 w-80 -translate-y-1/2 rounded-full border border-white/[0.07]"
              aria-hidden="true"
            />
            <div className="flex items-start gap-5">
              <div className="flex gap-2">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.06] ring-1 ring-white/10">
                  <Globe2 className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.06] ring-1 ring-white/10">
                  <Server className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                </span>
              </div>
              <div>
                <h3 className="text-2xl text-white">Domains, hosting &amp; servers</h3>
                <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-silver-300">
                  Register your domain and host your product on NVMe storage with LiteSpeed and free SSL — managed by the
                  same team that builds it.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="inverse" size="lg">
                <Link to="/pricing">View hosting plans</Link>
              </Button>
              <Button asChild variant="outlineInverse" size="lg">
                <Link to="/services#infrastructure">Infrastructure services</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default ServicesOverview;
