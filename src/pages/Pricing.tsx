import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import CTASection from "@/components/common/CTASection";
import FAQList from "@/components/common/FAQList";
import PageHero from "@/components/common/PageHero";
import PlanCard from "@/components/common/PlanCard";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { hostingFaqs } from "@/data/faqs";
import { plans } from "@/data/plans";
import { site } from "@/data/site";
import { usePageMeta } from "@/hooks/use-page-meta";

const Pricing = () => {
  usePageMeta({
    title: "Hosting Plans & Pricing",
    description: "Atherin hosting plans on NVMe storage with LiteSpeed, free SSL and unlimited bandwidth. Starter, Pro and Enterprise plans.",
    path: "/pricing",
  });

  return (
    <>
      <PageHero
        visual="/3d/globe.webp"
        hue="61,139,255"
        eyebrow="Hosting plans"
        title={
          <>
            Simple, <em className="text-gradient-warm pr-1 font-serif font-normal italic">transparent</em> hosting.
          </>
        }
        description="Fast NVMe hosting on LiteSpeed with free SSL and unlimited bandwidth. Choose the plan that fits your project."
      >
        <Button asChild variant="outline" size="lg">
          <a href={site.clientAreaUrl}>
            Existing customer? Client Area <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
      </PageHero>

      <section id="pricing" className="section border-t border-white/[0.08] bg-night-700 !pt-16" aria-labelledby="plans-title">
        <div className="container-site">
          <h2 id="plans-title" className="sr-only">
            Hosting plans
          </h2>
          <div className="grid items-stretch gap-5 md:grid-cols-3">
            {plans.map((plan, i) => (
              <Reveal key={plan.name} delay={i * 80} className="h-full">
                <PlanCard plan={plan} />
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Need a domain, a custom server set-up or a bigger plan?{" "}
            <Link to="/contact?service=Web%20Hosting" className="font-medium text-mist-100 underline underline-offset-4">
              Talk to us
            </Link>
            .
          </p>
        </div>
      </section>

      <section id="hosting-faq" className="section" aria-labelledby="hosting-faq-title">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="Hosting FAQ" title={<span id="hosting-faq-title">Hosting &amp; domains, explained.</span>} />
          </div>
          <Reveal className="lg:col-span-8">
            <FAQList items={hostingFaqs} />
          </Reveal>
        </div>
      </section>

      <CTASection title="Need a website or app to go with your hosting?" />
    </>
  );
};

export default Pricing;
