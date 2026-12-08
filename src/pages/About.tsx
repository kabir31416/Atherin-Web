import { Compass, Eye, Gem, Handshake, ShieldCheck, Sparkles } from "lucide-react";
import CTASection from "@/components/common/CTASection";
import PageHero from "@/components/common/PageHero";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { processSteps, valueProps } from "@/data/process";
import { site } from "@/data/site";
import { usePageMeta } from "@/hooks/use-page-meta";

const values = [
  { icon: Gem, title: "Craft", body: "We care about the details — clean code, thoughtful design and products that feel solid." },
  { icon: Handshake, title: "Partnership", body: "We work with you, not just for you, and explain decisions in plain language." },
  { icon: ShieldCheck, title: "Reliability", body: "Secure, maintainable solutions that keep working long after launch day." },
  { icon: Sparkles, title: "Progress", body: "We keep learning and adopt new technology when it genuinely helps our clients." },
];

const About = () => {
  usePageMeta({
    title: "About",
    description: "Atherin is a software development and digital technology company based in Rajshahi, Bangladesh — your partner from idea to launch.",
    path: "/about",
  });

  return (
    <>
      <PageHero
        visual="/3d/core.webp"
        eyebrow="About Atherin"
        title={
          <>
            Technology partner for ambitious ideas<span className="text-ember-500">.</span>
          </>
        }
        description="Atherin is a software development and digital technology company based in Rajshahi, Bangladesh. We help individuals, startups and businesses plan, build and run the digital products they need to grow."
      />

      <section className="section border-t border-ink-900/[0.08] bg-white" aria-label="Mission and vision">
        <div className="container-site grid gap-5 md:grid-cols-2">
          {[
            {
              icon: Compass,
              label: "Mission",
              text: "To make professional, reliable technology accessible to every business — by delivering complete digital solutions with care and clarity.",
            },
            {
              icon: Eye,
              label: "Vision",
              text: "To be the technology partner businesses trust to build their digital future — from the first website to complex, scalable software.",
            },
          ].map((item, i) => (
            <Reveal key={item.label} delay={i * 90} className={i === 0 ? "section-dark rounded-3xl p-8 sm:p-12" : "surface p-8 sm:p-12"}>
              {i === 0 && <div className="starfield absolute inset-0 -z-10 opacity-60" aria-hidden="true" />}
              <item.icon className={i === 0 ? "h-7 w-7 text-ember-400" : "h-7 w-7 text-ember-600"} strokeWidth={1.5} aria-hidden="true" />
              <h2 className={`mt-10 font-mono text-[11px] uppercase tracking-[0.18em] ${i === 0 ? "text-silver-300" : "text-silver-500"}`}>
                {item.label}
              </h2>
              <p className={`mt-4 font-display text-2xl font-medium leading-snug tracking-tight sm:text-3xl ${i === 0 ? "text-white" : "text-ink-900"}`}>
                {item.text}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="values-title">
        <div className="container-site">
          <SectionHeading eyebrow="Values" title={<span id="values-title">What guides our work.</span>} />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 70} className="surface p-7">
                <v.icon className="h-6 w-6 text-ink-900" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-10 text-xl text-ink-900">{v.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{v.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-t border-ink-900/[0.08] bg-white" aria-labelledby="why-work-title">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Why work with us"
              title={<span id="why-work-title">Built for the long run.</span>}
              description={`Based in ${site.contact.address[1]} — and ready to work with clients wherever they are, with the same process and care.`}
            />
          </div>
          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7">
            {valueProps.map((v, i) => (
              <Reveal key={v.title} delay={i * 70} className="border-t border-ink-900/10 pt-6">
                <span className="font-mono text-xs text-ember">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-xl text-ink-900">{v.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{v.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="how-title">
        <div className="container-site">
          <SectionHeading eyebrow="How we work" title={<span id="how-title">A clear process, start to finish.</span>} />
          <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-ink-900/[0.08] bg-ink-900/[0.08] sm:grid-cols-2 lg:grid-cols-3">
            {processSteps.map((s, i) => (
              <Reveal as="li" key={s.index} delay={i * 60} className="bg-paper-50 p-7">
                <span className="font-mono text-xs text-silver-500">{s.index}</span>
                <h3 className="mt-8 text-lg text-ink-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <CTASection />
    </>
  );
};

export default About;
