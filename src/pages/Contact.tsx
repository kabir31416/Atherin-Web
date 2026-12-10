import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import ContactForm from "@/components/common/ContactForm";
import PageHero from "@/components/common/PageHero";
import Reveal from "@/components/common/Reveal";
import SocialIcon from "@/components/common/SocialIcon";
import { site, whatsappLink } from "@/data/site";
import { usePageMeta } from "@/hooks/use-page-meta";

const Contact = () => {
  usePageMeta({
    title: "Contact",
    description: "Start your project with Atherin. Email support@atherin.cc or message us on WhatsApp at +880 1410 777515.",
    path: "/contact",
  });
  const socials = site.socials.filter((s) => s.href);

  const channels = [
    { icon: Mail, label: "Email", value: site.contact.email, href: `mailto:${site.contact.email}`, external: false },
    { icon: MessageCircle, label: "WhatsApp", value: site.contact.phoneDisplay, href: whatsappLink(), external: true },
  ];

  return (
    <>
      <PageHero
        visual="/3d/phone.webp"
        hue="255,79,154"
        eyebrow="Contact"
        title={
          <>
            Let's build something <em className="text-gradient-warm pr-1 font-serif font-normal italic">great.</em>
          </>
        }
        description="Tell us about your project — a website, an app, a system or hosting — and we'll get back to you with next steps."
      />

      <section id="contact" className="section border-t border-white/[0.08] !pt-16" aria-label="Contact Atherin">
        <div className="container-site grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <h2 className="sr-only">Project inquiry form</h2>
            <ContactForm />
          </Reveal>

          <Reveal className="flex flex-col gap-5 lg:col-span-5" delay={90}>
            <h2 className="sr-only">Other ways to reach us</h2>
            {channels.map((c) => (
              <a
                key={c.label}
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="surface-interactive group flex items-center gap-5 p-6"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-mist-100 transition-colors duration-500 group-hover:border-transparent group-hover:bg-flare-500 group-hover:text-night-900">
                  <c.icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className="flex-1">
                  <span className="block font-mono text-[11px] uppercase tracking-[0.18em] text-mist-400">{c.label}</span>
                  <span className="mt-1 block break-all font-display text-lg font-medium text-mist-100 sm:text-xl">{c.value}</span>
                </span>
                <ArrowUpRight className="h-5 w-5 text-mist-400 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-flare-400" aria-hidden="true" />
              </a>
            ))}

            <div className="border-aura relative isolate overflow-hidden rounded-3xl bg-night-800 p-7">
              <div className="bg-grid absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_top_right,#000,transparent_70%)]" aria-hidden="true" />
              <MapPin className="h-5 w-5 text-flare-400" aria-hidden="true" />
              <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-mist-300">Office</p>
              <address className="mt-2 font-display text-xl not-italic leading-snug text-mist-100">
                {site.contact.address.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              <p className="mt-6 font-mono text-[11px] text-mist-400">24.36°N · 88.84°E</p>
            </div>

            <a href={site.clientAreaUrl} className="surface-interactive flex items-center justify-between p-6">
              <span>
                <span className="block font-mono text-[11px] uppercase tracking-[0.18em] text-mist-400">Existing customers</span>
                <span className="mt-1 block text-[15px] font-medium text-mist-100">Manage hosting, domains &amp; invoices in the Client Area</span>
              </span>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-mist-400" aria-hidden="true" />
            </a>

            {socials.length > 0 && (
              <ul className="flex gap-2">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Atherin on ${s.label}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-night-700 hover:border-white/40">
                      <SocialIcon label={s.label} className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
};

export default Contact;
