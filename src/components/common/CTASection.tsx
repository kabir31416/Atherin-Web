import { ArrowRight, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/data/site";
import Reveal from "./Reveal";

interface CTASectionProps {
  title?: string;
  description?: string;
}

/** Dark, space-inspired closing call to action. */
const CTASection = ({
  title = "Have an idea? Let's build it together.",
  description = "Tell us what you want to create — a website, an app, a system for your business — and we'll help you plan the best way to get there.",
}: CTASectionProps) => (
  <section className="px-3 pb-3 sm:px-4 sm:pb-4" aria-labelledby="cta-title">
    <div className="section-dark rounded-[28px] sm:rounded-[36px]">
      <div className="starfield absolute inset-0 -z-10 opacity-70" aria-hidden="true" />
      {/* Eclipse planet */}
      <div
        className="absolute left-1/2 top-[78%] -z-10 aspect-square w-[180%] -translate-x-1/2 rounded-full bg-ink-900 sm:top-[72%] sm:w-[120%]"
        style={{
          boxShadow: "0 -1.5px 0 rgba(255,154,102,0.8), 0 -30px 90px -10px rgba(240,86,29,0.45), 0 -120px 200px -40px rgba(240,86,29,0.25)",
        }}
        aria-hidden="true"
      />
      <div className="container-site relative py-24 text-center sm:py-32">
        <Reveal className="mx-auto max-w-3xl">
          <span className="eyebrow justify-center">
            <span className="eyebrow-dot" aria-hidden="true" />
            Start a project
          </span>
          <h2 id="cta-title" className="mt-6 text-display-xl text-white">
            {title}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-silver-300 sm:text-lg">{description}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild variant="accent" size="xl">
              <Link to="/contact">
                Start Your Project
                <ArrowRight className="transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outlineInverse" size="xl">
              <a href={whatsappLink("Hi Atherin, I'd like to discuss a project.")} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                Chat on WhatsApp
              </a>
            </Button>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

export default CTASection;
