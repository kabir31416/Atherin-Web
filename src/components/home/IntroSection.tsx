import { Cloud, Code2, TrendingUp } from "lucide-react";
import Reveal from "@/components/common/Reveal";

const pillars = [
  {
    icon: Code2,
    label: "Build",
    title: "Development",
    body: "Websites, web applications, Android & iOS apps and custom software, engineered for performance.",
  },
  {
    icon: Cloud,
    label: "Run",
    title: "Infrastructure",
    body: "Domain registration, fast hosting and server management that keep your product online and secure.",
  },
  {
    icon: TrendingUp,
    label: "Grow",
    title: "Business solutions",
    body: "E-commerce, automation and management systems that help your business sell more and work smarter.",
  },
];

const IntroSection = () => (
  <section className="section" aria-labelledby="intro-title">
    <div className="container-site">
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-3">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            <span className="text-ink-900">01</span> / Who we are
          </span>
        </Reveal>
        <Reveal className="lg:col-span-9" delay={80}>
          <h2 id="intro-title" className="text-display-lg text-ink-900">
            Atherin is your complete technology partner.{" "}
            <span className="text-silver-400">
              We design, build and run digital products — so individuals, startups and businesses can go from first idea to
              a live, growing product with one team.
            </span>
          </h2>
        </Reveal>
      </div>

      <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-ink-900/[0.08] bg-ink-900/[0.08] md:grid-cols-3 lg:mt-24">
        {pillars.map((p, i) => (
          <Reveal key={p.title} delay={i * 90} className="group relative bg-paper-50 p-8 transition-colors duration-500 hover:bg-white sm:p-10">
            <div className="flex items-center justify-between">
              <p.icon className="h-6 w-6 text-ink-900" strokeWidth={1.5} aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ember">{p.label}</span>
            </div>
            <h3 className="mt-14 text-2xl text-ink-900">{p.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{p.body}</p>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default IntroSection;
