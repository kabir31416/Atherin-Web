import { useRef, type ReactNode } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/data/site";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import Magnetic from "./Magnetic";
import Reveal from "./Reveal";

interface CTASectionProps {
  title?: ReactNode;
  description?: string;
  /** Primary button label */
  ctaLabel?: string;
}

const defaultTitle = (
  <>
    <span className="block">Have an idea?</span>
    <span className="block">
      Let&rsquo;s <em className="text-gradient pr-2 font-serif font-normal italic">engineer</em> it.
    </span>
  </>
);

/** Cinematic closing call to action: aura light, grid horizon, chrome core rising on scroll. */
const CTASection = ({
  title = defaultTitle,
  description = "Tell us what you want to build — a website, an app, a system for your business — and we'll help you plan the best way to get there.",
  ctaLabel = "Start Your Project",
}: CTASectionProps) => {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, { start: 1, end: 1 });

  return (
    <section className="px-3 pb-3 sm:px-4 sm:pb-4" aria-labelledby="cta-title">
      <div ref={ref} className="relative isolate overflow-hidden rounded-[28px] border border-white/[0.07] bg-night-800 sm:rounded-[40px]">
        {/* Aura light from below */}
        <div
          className="absolute bottom-[-40%] left-1/2 -z-10 h-[760px] w-[1100px] -translate-x-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, rgba(255,116,61,0.42), rgba(255,79,154,0.22) 45%, rgba(143,107,255,0.14) 70%, transparent)",
          }}
          aria-hidden="true"
        />
        <div className="bg-grid absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_at_50%_100%,#000,transparent_70%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute bottom-[-50%] left-1/2 -z-10 w-[760px] -translate-x-1/2 sm:bottom-[-62%] sm:w-[900px]" aria-hidden="true">
          <img
            src="/3d/core.webp"
            alt=""
            width={1200}
            height={1200}
            loading="lazy"
            decoding="async"
            className="parallax w-full"
            style={{ ["--depth" as string]: "-90px" }}
          />
        </div>
        <div className="container-site relative pb-[320px] pt-24 text-center sm:pb-[380px] sm:pt-36">
          <Reveal className="mx-auto max-w-4xl" variant="blur">
            <span className="eyebrow justify-center">
              <span className="eyebrow-dot" aria-hidden="true" />
              Start a project
            </span>
            <h2 id="cta-title" className="mt-7 text-display-2xl font-semibold text-mist-100">
              {title}
            </h2>
            <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-mist-300 sm:text-lg">{description}</p>
            <div className="mt-11 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Magnetic className="flex w-full sm:w-auto">
                <Button asChild variant="accent" size="xl" className="w-full sm:w-auto">
                  <Link to="/contact">
                    {ctaLabel}
                    <ArrowRight className="transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </Button>
              </Magnetic>
              <Button asChild variant="outline" size="xl" className="w-full sm:w-auto">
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
};

export default CTASection;
