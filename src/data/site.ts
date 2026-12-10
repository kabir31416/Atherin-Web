/**
 * Single source of truth for Atherin's business information.
 * Only genuine data belongs here — leave a field empty rather than inventing it.
 */
export const site = {
  name: "Atherin",
  url: "https://atherin.cc",
  tagline: "Software development & digital technology company",
  description:
    "Atherin builds websites, web applications, Android & iOS apps, custom software, e-commerce and automation — plus domains and hosting to run them.",
  clientAreaUrl: "https://client.atherin.cc/",
  contact: {
    email: "support@atherin.cc",
    phoneDisplay: "+880 1410 777515",
    phoneE164: "8801410777515",
    address: ["3rd floor, Mashjid Market, Baneshwar", "Puthia, Rajshahi, Bangladesh"],
  },
  /**
   * Add real profile URLs to show social icons in the footer & contact page.
   * Entries with an empty href are not rendered.
   */
  socials: [
    { label: "Facebook", href: "" },
    { label: "LinkedIn", href: "" },
    { label: "GitHub", href: "" },
    { label: "Instagram", href: "" },
  ] as { label: "Facebook" | "LinkedIn" | "GitHub" | "Instagram" | "X"; href: string }[],
} as const;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${site.contact.phoneE164}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const navLinks = [
  { label: "Services", to: "/services" },
  { label: "Portfolio", to: "/portfolio" },
  { label: "Pricing", to: "/pricing" },
  { label: "Dev Lab", to: "/tools" },
  { label: "About", to: "/about" },
  { label: "Our Team", to: "/team" },
  { label: "Contact", to: "/contact" },
] as const;
