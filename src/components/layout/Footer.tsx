import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight, Mail, MapPin, MessageCircle, Phone, Sparkles } from "lucide-react";
import Reveal from "@/components/common/Reveal";
import SocialIcon from "@/components/common/SocialIcon";
import { site, whatsappLink } from "@/data/site";

/** Footer link lists. Every target is an existing route or section anchor. */
const companyLinks = [
  { label: "About Atherin", to: "/about" },
  { label: "Our Team", to: "/team" },
  { label: "Portfolio", to: "/portfolio" },
  { label: "Pricing", to: "/pricing" },
  { label: "Contact", to: "/contact" },
];

const serviceLinks = [
  { label: "Web Development", to: "/services#web-development" },
  { label: "App Development", to: "/services#mobile-apps" },
  { label: "Custom Software", to: "/services#custom-software" },
  { label: "WordPress Development", to: "/services#wordpress" },
  { label: "Domain & Hosting", to: "/services#cloud" },
  { label: "Business Automation", to: "/services#business-automation" },
];

const resourceLinks: { label: string; to?: string; href?: string }[] = [
  { label: "Developer Lab", to: "/tools" },
  { label: "Client Area", href: site.clientAreaUrl },
  { label: "Hosting FAQ", to: "/pricing#hosting-faq" },
];

const linkClass =
  "group inline-flex items-center gap-1.5 text-[15px] text-mist-300 transition-colors duration-300 hover:text-mist-50 focus-visible:text-mist-50";

const LinkArrow = () => (
  <ArrowUpRight
    className="h-3.5 w-3.5 -translate-x-1 translate-y-0.5 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
    aria-hidden="true"
  />
);

const ColumnTitle = ({ children }: { children: string }) => (
  <h3 className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-mist-400">
    <span className="h-px w-5 bg-gradient-to-r from-aura-violet to-transparent" aria-hidden="true" />
    {children}
  </h3>
);

const scrollToTop = () => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  document.getElementById("main")?.focus({ preventScroll: true });
};

const Footer = () => {
  const socials = site.socials.filter((s) => s.href);
  const year = new Date().getFullYear();

  return (
    <footer className="relative isolate overflow-hidden bg-night-950 text-mist-100" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">
        Site footer
      </h2>

      {/* Atmosphere: fine grid, violet glow over the brand stage, slow-moving aura */}
      <div className="bg-grid absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(to_bottom,#000_10%,transparent_75%)]" aria-hidden="true" />
      <div className="footer-glow absolute left-1/2 top-[-260px] -z-10 h-[720px] w-[1200px] max-w-[160vw] -translate-x-1/2" aria-hidden="true" />
      <div
        className="orb -z-10 right-[-12%] top-[30%] h-[36vmax] w-[36vmax]"
        style={{ ["--orb" as string]: "rgba(255,79,154,0.08)", ["--orb-dur" as string]: "30s" }}
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(143,107,255,0.5),rgba(255,116,61,0.4),transparent)]" aria-hidden="true" />

      <div className="container-site pb-10 pt-16 sm:pt-24">
        {/* ── Brand stage ─────────────────────────────────────────── */}
        <Reveal variant="scale" className="relative">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8 lg:gap-10">
            <Link to="/" aria-label="Atherin — home" className="footer-mark group relative shrink-0">
              <span className="absolute -inset-6 rounded-[44px] bg-aura-violet/25 blur-2xl transition-opacity duration-700 group-hover:opacity-100 sm:opacity-80" aria-hidden="true" />
              <span className="relative block overflow-hidden rounded-[26px] border border-white/15 shadow-violet sm:rounded-[32px]">
                <img
                  src="/favicon.png"
                  alt="Atherin logo"
                  width={289}
                  height={289}
                  loading="lazy"
                  decoding="async"
                  className="h-24 w-24 transition-transform duration-700 ease-out-expo group-hover:scale-105 sm:h-32 sm:w-32 lg:h-[164px] lg:w-[164px] xl:h-[184px] xl:w-[184px]"
                />
                <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(140deg,rgba(255,255,255,0.28),transparent_45%)]" aria-hidden="true" />
              </span>
            </Link>
            <p
              className="footer-wordmark select-none whitespace-nowrap text-center font-display font-extrabold uppercase leading-[0.8] tracking-[-0.055em] sm:text-left"
              aria-hidden="true"
            >
              Atherin
            </p>
          </div>
          <div className="mt-10 flex flex-col gap-4 border-y border-white/[0.07] py-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-[15px] leading-relaxed text-mist-300">
              Software development and digital technology partner — websites, apps, custom software and the infrastructure to run them.
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist-400">Design · Engineering · Infrastructure</p>
          </div>
        </Reveal>

        {/* ── Information columns ─────────────────────────────────── */}
        <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-12 sm:mt-16 lg:grid-cols-12 lg:gap-8">
          {/* 01 Contact */}
          <div className="col-span-2 lg:col-span-5">
            <ColumnTitle>Contact</ColumnTitle>
            <ul className="mt-6 space-y-4 text-[15px] text-mist-300">
              <li>
                <a href={`mailto:${site.contact.email}`} className="group inline-flex items-center gap-3 transition-colors hover:text-mist-50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-flare-400 transition-colors group-hover:border-flare-500/50">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {site.contact.email}
                </a>
              </li>
              <li>
                <a href={`tel:+${site.contact.phoneE164}`} className="group inline-flex items-center gap-3 transition-colors hover:text-mist-50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-flare-400 transition-colors group-hover:border-flare-500/50">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {site.contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-flare-400">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <address className="pt-1.5 not-italic leading-relaxed">
                  {site.contact.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </li>
            </ul>

            {/* Inquiry card */}
            <div className="relative mt-8 overflow-hidden rounded-[28px] border border-white/[0.09] bg-night-800 p-6 shadow-lift sm:p-7">
              <div
                className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full"
                style={{ background: "radial-gradient(closest-side, rgba(143,107,255,0.35), rgba(255,116,61,0.12) 60%, transparent)" }}
                aria-hidden="true"
              />
              <div className="relative flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#FF743D,#FF4F9A_55%,#8F6BFF)] text-white shadow-aura">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-2xl font-semibold tracking-[-0.02em] text-mist-100">Let&rsquo;s talk.</p>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-mist-300">Have a project in mind? Tell us what you want to build and we&rsquo;ll help you plan it.</p>
                </div>
              </div>
              <div className="relative mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  to="/contact"
                  className="btn-aura inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-semibold text-night-900 transition-transform duration-300 hover:-translate-y-0.5"
                >
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={whatsappLink("Hi Atherin, I'd like to discuss a project.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/[0.12] px-5 text-[14px] font-medium text-mist-100 transition-colors hover:border-white/30 hover:bg-white/[0.04]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* 02 Company */}
          <nav className="lg:col-span-2 lg:col-start-7" aria-label="Company">
            <ColumnTitle>Company</ColumnTitle>
            <ul className="mt-6 space-y-3.5">
              {companyLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={linkClass}>
                    {l.label}
                    <LinkArrow />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* 03 Services */}
          <nav className="lg:col-span-2" aria-label="Services">
            <ColumnTitle>Services</ColumnTitle>
            <ul className="mt-6 space-y-3.5">
              {serviceLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={linkClass}>
                    {l.label}
                    <LinkArrow />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* 04 Social & resources */}
          <nav className="col-span-2 sm:col-span-1 lg:col-span-2" aria-label="Social and resources">
            <ColumnTitle>{socials.length ? "Social & Resources" : "Resources"}</ColumnTitle>
            {socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Atherin on ${s.label}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-mist-200 transition-all duration-300 hover:-translate-y-0.5 hover:border-aura-violet/60 hover:text-mist-50 hover:shadow-violet"
                    >
                      <SocialIcon label={s.label} className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <ul className="mt-6 space-y-3.5">
              {resourceLinks.map((l) => (
                <li key={l.label}>
                  {l.to ? (
                    <Link to={l.to} className={linkClass}>
                      {l.label}
                      <LinkArrow />
                    </Link>
                  ) : (
                    <a href={l.href} className={linkClass}>
                      {l.label}
                      <LinkArrow />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* ── Bottom bar ──────────────────────────────────────────── */}
        <div className="mt-16 flex flex-col gap-6 border-t border-white/[0.08] pt-8 text-sm text-mist-400 sm:mt-20 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} <span className="text-mist-200">Atherin</span>. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link to="/privacy" className="link-underline transition-colors hover:text-mist-100">
              Privacy Policy
            </Link>
            <Link to="/terms" className="link-underline transition-colors hover:text-mist-100">
              Terms &amp; Conditions
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="group ml-auto inline-flex items-center gap-2.5 text-mist-300 transition-colors hover:text-mist-50 md:ml-4"
            >
              Back to top
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.12] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-transparent group-hover:bg-mist-100 group-hover:text-night-900">
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
