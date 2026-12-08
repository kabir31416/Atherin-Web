import { Link } from "react-router-dom";
import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import Logo from "@/components/brand/Logo";
import SocialIcon from "@/components/common/SocialIcon";
import { navLinks, site, whatsappLink } from "@/data/site";
import { serviceCategories, services } from "@/data/services";

const Footer = () => {
  const socials = site.socials.filter((s) => s.href);
  const year = new Date().getFullYear();

  return (
    <footer className="section-dark mt-0" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">
        Site footer
      </h2>
      <div className="bg-grid-dark absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(to_bottom,#000,transparent_70%)]" aria-hidden="true" />
      <div className="container-site pb-10 pt-20 sm:pt-24">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo tone="light" />
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-silver-300">
              Software development and digital technology partner — websites, apps, custom software and the infrastructure to run them.
            </p>
            {socials.length > 0 && (
              <ul className="mt-8 flex gap-2">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Atherin on ${s.label}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-silver-200 transition-colors hover:border-ember-500 hover:text-white"
                    >
                      <SocialIcon label={s.label} className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8" aria-label="Footer">
            <div>
              <h3 className="eyebrow text-silver-400">Services</h3>
              <ul className="mt-5 space-y-3">
                {serviceCategories.map((c) => (
                  <li key={c.id}>
                    <Link to={`/services#${c.id}`} className="link-underline text-[15px] text-silver-200 hover:text-white">
                      {c.title}
                    </Link>
                  </li>
                ))}
                {services
                  .filter((s) => ["domain-registration", "web-hosting"].includes(s.slug))
                  .map((s) => (
                    <li key={s.slug}>
                      <Link to={`/services#${s.slug}`} className="link-underline text-[15px] text-silver-200 hover:text-white">
                        {s.title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
            <div>
              <h3 className="eyebrow text-silver-400">Company</h3>
              <ul className="mt-5 space-y-3">
                {navLinks.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="link-underline text-[15px] text-silver-200 hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a href={site.clientAreaUrl} className="link-underline inline-flex items-center gap-1 text-[15px] text-silver-200 hover:text-white">
                    Client Area <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h3 className="eyebrow text-silver-400">Contact</h3>
              <ul className="mt-5 space-y-4 text-[15px] text-silver-200">
                <li>
                  <a href={`mailto:${site.contact.email}`} className="inline-flex items-center gap-3 hover:text-white">
                    <Mail className="h-4 w-4 text-ember-400" aria-hidden="true" />
                    {site.contact.email}
                  </a>
                </li>
                <li>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 hover:text-white">
                    <MessageCircle className="h-4 w-4 text-ember-400" aria-hidden="true" />
                    {site.contact.phoneDisplay}
                  </a>
                </li>
                <li className="flex gap-3">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-ember-400" aria-hidden="true" />
                  <address className="not-italic leading-relaxed">
                    {site.contact.address.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        {/* Oversized wordmark */}
        <p
          className="pointer-events-none mt-20 select-none bg-gradient-to-b from-white/[0.14] to-white/0 bg-clip-text text-center font-display text-[22vw] font-semibold leading-[0.8] tracking-[-0.06em] text-transparent lg:text-[17rem]"
          aria-hidden="true"
        >
          atherin
        </p>

        <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-8 text-sm text-silver-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Atherin. All rights reserved.</p>
          <p className="font-mono text-xs uppercase tracking-[0.18em]">Puthia · Rajshahi · Bangladesh</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
