import { ArrowRight, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/data/site";
import Magnetic from "./Magnetic";
import Reveal from "./Reveal";

interface CTASectionProps {
  title?: string;
  description?: string;
}

/** Charcoal closing call to action with the chrome centerpiece rising from below. */
const CTASection = ({
  title = "Have an idea? Let's engineer it.",
  description = "Tell us what you want to build — a website, an app, a system for your business — and we'll help you plan the best way to get there.",
}: CTASectionProps) => (
  <section className="px-3 pb-3 sm:px-4 sm:pb-4" aria-labelledby="cta-title">
    <div className="section-dark rounded-[28px] sm:rounded-[36px]">
      <div className="bg-grid-dark absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_50%_100%,#000,transparent_70%)]" aria-hidden="true" />
      <div
        className="absolute bottom-[-30%] left-1/2 -z-10 h-[520px] w-[520px] -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(232,117,50,0.35), transparent 60%)" }}
        aria-hidden="true"
      />
      <img
        src="/3d/core.webp"
        alt=""
        width={1200}
        height={1200}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute bottom-[-46%] left-1/2 -z-10 w-[720px] max-w-none -translate-x-1/2 opacity-90 sm:bottom-[-58%] sm:w-[820px]"
        aria-hidden="true"
      />
      <div className="container-site relative pb-[300px] pt-24 text-center sm:pb-[340px] sm:pt-32">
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
            <Magnetic className="flex w-full sm:w-auto">
              <Button asChild variant="accent" size="xl" className="w-full sm:w-auto">
                <Link to="/contact">
                  Start Your Project
                  <ArrowRight className="transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
                </Link>
              </Button>
            </Magnetic>
            <Button asChild variant="outlineInverse" size="xl" className="w-full sm:w-auto">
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
