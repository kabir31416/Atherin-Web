import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import NetworkBackdrop from "@/components/common/NetworkBackdrop";
import { site } from "@/data/site";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

interface LegalPageProps {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  /** ISO date, e.g. "2026-12-10" */
  updated: string;
  sections: LegalSection[];
}

/** Shared layout for the Privacy Policy and Terms pages: hero, sticky contents, readable prose. */
const LegalPage = ({ eyebrow, title, intro, updated, sections }: LegalPageProps) => {
  const date = new Date(`${updated}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <>
      <section className="relative isolate overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-44">
        <div className="bg-grid mask-fade-y absolute inset-0 -z-10" aria-hidden="true" />
        <NetworkBackdrop className="absolute inset-x-0 top-16 -z-10 h-[300px] w-full opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
        <div className="orb -z-10 right-[-20%] top-[-40%] h-[50vmax] w-[50vmax]" style={{ ["--orb" as string]: "rgba(143,107,255,0.14)" }} aria-hidden="true" />
        <div className="container-site max-w-4xl">
          <span className="enter eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            {eyebrow}
          </span>
          <h1 className="mt-6 text-display-xl font-semibold text-mist-100">
            <span className="line-mask">
              <span style={{ ["--d" as string]: "80ms" }}>{title}</span>
            </span>
          </h1>
          <div className="enter mt-7 max-w-2xl text-lg leading-relaxed text-mist-300" style={{ ["--d" as string]: "220ms" }}>
            {intro}
          </div>
          <p className="enter mt-6 font-mono text-[12px] uppercase tracking-[0.16em] text-mist-400" style={{ ["--d" as string]: "300ms" }}>
            Last updated: <time dateTime={updated}>{date}</time>
          </p>
        </div>
      </section>

      <section className="border-t border-white/[0.07] pb-24 pt-14 sm:pb-32">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <nav className="lg:col-span-3" aria-label="On this page">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <p className="eyebrow">On this page</p>
              <ol className="mt-5 space-y-2.5 text-[14px]">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="flex gap-3 text-mist-300 transition-colors hover:text-mist-50">
                      <span className="font-mono text-[11px] leading-6 text-mist-400">{String(i + 1).padStart(2, "0")}</span>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
          <div className="legal-prose max-w-3xl lg:col-span-8 lg:col-start-5">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28 border-b border-white/[0.07] pb-10 pt-2 [&:not(:first-child)]:pt-10" aria-labelledby={`${s.id}-t`}>
                <h2 id={`${s.id}-t`} className="flex items-baseline gap-4 font-display text-2xl font-semibold tracking-[-0.02em] text-mist-100">
                  <span className="font-mono text-[12px] font-normal text-flare-400">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </h2>
                <div className="mt-5 space-y-4 text-[15.5px] leading-relaxed text-mist-300">{s.body}</div>
              </section>
            ))}
            <p className="mt-10 text-[15px] leading-relaxed text-mist-300">
              Questions? Email{" "}
              <a href={`mailto:${site.contact.email}`} className="text-mist-100 underline decoration-white/30 underline-offset-4 hover:decoration-flare-500">
                {site.contact.email}
              </a>{" "}
              or use the <Link to="/contact" className="text-mist-100 underline decoration-white/30 underline-offset-4 hover:decoration-flare-500">contact page</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default LegalPage;
