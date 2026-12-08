import { testimonials } from "@/data/testimonials";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";

/** Renders only when genuine testimonials exist in src/data/testimonials.ts. */
const Testimonials = () => {
  if (testimonials.length === 0) return null;
  return (
    <section className="section" aria-labelledby="testimonials-title">
      <div className="container-site">
        <SectionHeading eyebrow="Client voices" title={<span id="testimonials-title">What our clients say</span>} />
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 80} as="figure" className="surface flex h-full flex-col p-8">
              <blockquote className="flex-1 text-lg leading-relaxed text-ink-900">“{t.quote}”</blockquote>
              <figcaption className="mt-8 border-t border-ink-900/10 pt-5">
                <p className="font-medium text-ink-900">{t.name}</p>
                <p className="text-sm text-muted-foreground">{t.role}</p>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
