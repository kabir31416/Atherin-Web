import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import ServiceGroupCard from "@/components/common/ServiceGroupCard";
import { serviceGroups, services } from "@/data/services";

/**
 * Bento layout: 01 wide, 02 / 03 / 04 / 05 standard, 06 dark & wide.
 *  row 1: [01 ··· wide ···][02]
 *  row 2: [03][04][05]
 *  row 3: [06 ········ dark ········]
 */
const layout: Record<string, { variant: "default" | "wide" | "dark"; span: string }> = {
  software: { variant: "wide", span: "lg:col-span-2" },
  web: { variant: "default", span: "" },
  mobile: { variant: "default", span: "" },
  cloud: { variant: "default", span: "" },
  automation: { variant: "default", span: "" },
  enterprise: { variant: "dark", span: "md:col-span-2 lg:col-span-3" },
};

const ServicesOverview = () => (
  <section id="services" className="section relative" aria-labelledby="services-title">
    <div className="container-site">
      <SectionHeading
        index="01"
        eyebrow="Solutions"
        size="xl"
        title={
          <span id="services-title">
            Everything your product needs, <em className="text-gradient-warm pr-1 font-serif font-normal italic">engineered</em> by one
            team.
          </span>
        }
        description="Six disciplines, one partner. Pick a starting point or let us shape the right combination for your project."
        action={
          <Button asChild variant="outline" size="lg">
            <Link to="/services">
              All {services.length} services
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:mt-20 lg:grid-cols-3">
        {serviceGroups.map((g, i) => (
          <Reveal key={g.id} delay={(i % 3) * 90} variant="scale" className={`h-full ${layout[g.id].span}`}>
            <ServiceGroupCard group={g} variant={layout[g.id].variant} />
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default ServicesOverview;
