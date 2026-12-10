import { ArrowRight, Compass, Eye, Gem, Handshake, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import CTASection from "@/components/common/CTASection";
import PageHero from "@/components/common/PageHero";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { processSteps, valueProps } from "@/data/process";
import { site } from "@/data/site";
import { team } from "@/data/team";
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
            Technology partner for <em className="text-gradient pr-1 font-serif font-normal italic">ambitious</em> ideas.
          </>
        }
        description="Atherin is a software development and digital technology company based in Rajshahi, Bangladesh. We help individuals, startups and businesses plan, build and run the digital products they need to grow."
      />

      <section className="section border-t border-white/[0.08] bg-night-800" aria-label="Mission and vision">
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
            <Reveal key={item.label} delay={i * 90} className={i === 0 ? "border-aura relative isolate overflow-hidden rounded-3xl bg-night-800 p-8 sm:p-12" : "surface p-8 sm:p-12"}>
              {i === 0 && <div className="orb -z-10 -right-24 -top-24 h-72 w-72" style={{ ["--orb" as string]: "rgba(255,116,61,0.25)" }} aria-hidden="true" />}
              <item.icon className={i === 0 ? "h-7 w-7 text-flare-400" : "h-7 w-7 text-flare-400"} strokeWidth={1.5} aria-hidden="true" />
              <h2 className={`mt-10 font-mono text-[11px] uppercase tracking-[0.18em] ${i === 0 ? "text-mist-300" : "text-mist-400"}`}>
                {item.label}
              </h2>
              <p className={`mt-4 font-display text-2xl font-medium leading-snug tracking-tight sm:text-3xl ${i === 0 ? "text-mist-100" : "text-mist-100"}`}>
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
                <v.icon className="h-6 w-6 text-mist-100" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-10 text-xl text-mist-100">{v.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{v.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-t border-white/[0.08] bg-night-800" aria-labelledby="why-work-title">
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
              <Reveal key={v.title} delay={i * 70} className="border-t border-white/10 pt-6">
                <span className="font-mono text-xs text-flare-400">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-xl text-mist-100">{v.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{v.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="how-title">
        <div className="container-site">
          <SectionHeading eyebrow="How we work" title={<span id="how-title">A clear process, start to finish.</span>} />
          <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">
            {processSteps.map((s, i) => (
              <Reveal as="li" key={s.index} delay={i * 60} className="bg-night-800 p-7">
                <span className="font-mono text-xs text-mist-400">{s.index}</span>
                <h3 className="mt-8 text-lg text-mist-100">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="pb-24 sm:pb-32" aria-labelledby="team-teaser-title">
        <div className="container-site">
          <Reveal>
            <Link
              to="/team"
              className="spotlight group flex flex-col gap-8 overflow-hidden rounded-[32px] border border-white/[0.08] bg-night-800 p-7 transition-colors duration-500 hover:border-white/[0.14] sm:p-10 md:flex-row md:items-center md:justify-between"
            >
              <div className="relative z-[2]">
                <span className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden="true" />
                  Our team
                </span>
                <h2 id="team-teaser-title" className="mt-5 text-display-lg font-semibold text-mist-100">
                  Meet the <em className="text-gradient pr-1 font-serif font-normal italic">minds</em> behind Atherin.
                </h2>
              </div>
              <div className="relative z-[2] flex items-center gap-6">
                <ul className="flex -space-x-4" aria-hidden="true">
                  {team.slice(0, 4).map((m) => (
                    <li key={m.id} className="h-14 w-14 overflow-hidden rounded-full border-2 border-night-800 bg-night-700 sm:h-16 sm:w-16">
                      <img src={m.image.srcSm} alt="" width={64} height={64} loading="lazy" decoding="async" className="h-full w-full object-cover grayscale transition duration-500 group-hover:grayscale-0" style={{ objectPosition: m.image.position }} />
                    </li>
                  ))}
                </ul>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-mist-100 text-night-900 transition-transform duration-500 group-hover:translate-x-1">
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  <span className="sr-only">Meet the team</span>
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>

      <CTASection />
    </>
  );
};

export default About;
