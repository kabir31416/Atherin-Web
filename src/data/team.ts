/**
 * Atherin team — the single source of truth for the /team page.
 *
 * Adding a photo:
 *   1. Put the portrait in /public/team/ — a 4:5 portrait, ideally ~800×1000 px
 *      WebP or JPG (optionally also a ~480px-wide copy for `srcSm`).
 *   2. Fill in that member's `image`, e.g.
 *        image: { src: "/team/sahariar-kabir.webp", alt: "Sahariar Kabir", position: "50% 25%" },
 *   Without an image, the member is shown with a monogram of their initials.
 *
 * Social links: leave `href` empty until you have the real URL — empty links are not shown.
 */

export type TeamAccent = "orange" | "violet" | "pink" | "blue";
export type TeamSocialLabel = "LinkedIn" | "GitHub" | "Facebook" | "Instagram" | "X" | "Website";

export interface TeamMember {
  /** Stable id, also used for the element id (/team#sahariar-kabir) */
  id: string;
  name: string;
  role: string;
  /** One or two sentences shown on the card */
  intro: string;
  /** Paragraphs shown in the profile dialog */
  bio: string[];
  expertise: string[];
  image?: {
    /** ~800px wide, 4:5 */
    src: string;
    /** Optional ~480px-wide copy for cards */
    srcSm?: string;
    alt?: string;
    /** CSS object-position, to keep the face in frame when cropped */
    position?: string;
  };
  socials: { label: TeamSocialLabel; href: string }[];
  /** Light colour used for this member's glow and monogram */
  accent: TeamAccent;
}

export const team: TeamMember[] = [
  {
    id: "sahariar-kabir",
    name: "Sahariar Kabir",
    role: "Founder · MERN Stack Developer",
    intro: "Founded Atherin and leads its direction — and still builds, turning ideas into full-stack web applications with MongoDB, Express, React and Node.js.",
    bio: [
      "Sahariar founded Atherin to give businesses one dependable partner for everything digital — from the first website to custom software and the infrastructure that runs it.",
      "As a MERN stack developer he stays hands-on: planning projects with clients, shaping product architecture and building full-stack applications end to end, while keeping every project focused on the client's real goals.",
    ],
    expertise: ["MongoDB", "Express.js", "React", "Node.js", "Product strategy", "Client partnerships"],
    socials: [
      { label: "LinkedIn", href: "" },
      { label: "GitHub", href: "" },
    ],
    accent: "orange",
  },
  {
    id: "sohanur-islam-shuvo",
    name: "Sohanur Islam Shuvo",
    role: "AI Engineer",
    intro: "Brings artificial intelligence into Atherin's products — from smart features and automation to practical machine-learning solutions.",
    bio: [
      "Shuvo focuses on applying AI where it genuinely helps a business: intelligent features inside applications, automation of repetitive work, and turning data into useful insight.",
      "He evaluates which models and tools fit each problem, integrates them safely into the products the team builds, and keeps solutions practical, measurable and maintainable.",
    ],
    expertise: ["Machine learning", "AI integration", "Python", "Automation", "Data analysis"],
    socials: [
      { label: "LinkedIn", href: "" },
      { label: "GitHub", href: "" },
    ],
    accent: "violet",
  },
  {
    id: "juyel-rana",
    name: "Md. Juyel Rana",
    role: "Software Engineer",
    intro: "Designs and builds reliable software — clean code, solid architecture and systems that are easy to maintain and extend.",
    bio: [
      "Juyel works across Atherin's custom software projects, turning requirements into well-structured, tested code — from business logic and APIs to the systems teams use every day.",
      "He cares about maintainability: code that other engineers can read, systems that scale with the business, and releases that stay stable after launch.",
    ],
    expertise: ["Software design", "Backend development", "APIs", "Databases", "Testing"],
    socials: [
      { label: "LinkedIn", href: "" },
      { label: "GitHub", href: "" },
    ],
    accent: "pink",
  },
  {
    id: "saud-khan",
    name: "Saud Khan",
    role: "Network Engineer",
    intro: "Keeps the infrastructure behind Atherin's work fast, secure and online — networks, servers and the connections between them.",
    bio: [
      "Saud looks after the infrastructure side of Atherin: designing and maintaining networks, configuring servers and making sure the services clients depend on stay reachable and secure.",
      "He works closely with the hosting and server management services, troubleshooting connectivity, hardening systems and planning infrastructure that can grow with each client.",
    ],
    expertise: ["Network design", "Routing & switching", "Server infrastructure", "Network security", "Troubleshooting"],
    socials: [
      { label: "LinkedIn", href: "" },
      { label: "Facebook", href: "" },
    ],
    accent: "blue",
  },
  {
    id: "saiful-islam",
    name: "Md. Saiful Islam",
    role: "Advisor · Dentist",
    intro: "A practising dentist who advises Atherin, bringing the perspective of a professional who relies on technology to serve people every day.",
    bio: [
      "Dr. Saiful Islam advises Atherin from outside the technology industry. As a dentist, he brings first-hand insight into how professionals and service businesses actually use software — and what they need from it.",
      "His perspective helps the team keep solutions practical, trustworthy and centred on the people who use them, especially for healthcare and service-focused clients.",
    ],
    expertise: ["Advisory", "Healthcare perspective", "Professional services", "User needs"],
    socials: [
      { label: "LinkedIn", href: "" },
      { label: "Facebook", href: "" },
    ],
    accent: "violet",
  },
  {
    id: "murad-hasan",
    name: "Murad Hasan",
    role: "SEO Specialist",
    intro: "Helps clients get found — making sure the websites Atherin builds are visible, fast and ready to rank in search.",
    bio: [
      "Murad leads search engine optimisation at Atherin. He researches what customers search for, structures sites and content around it, and makes sure every launch is technically sound for search engines.",
      "From keyword research and on-page optimisation to technical audits and performance, he helps clients turn their website into a steady source of visitors and enquiries.",
    ],
    expertise: ["Technical SEO", "Keyword research", "On-page SEO", "Content strategy", "Site performance"],
    socials: [
      { label: "LinkedIn", href: "" },
      { label: "Facebook", href: "" },
    ],
    accent: "orange",
  },
];

/** RGB triplets for each accent, used in inline gradients */
export const accentRgb: Record<TeamAccent, string> = {
  orange: "255,116,61",
  violet: "143,107,255",
  pink: "255,79,154",
  blue: "61,139,255",
};

/** "Md. Juyel Rana" → "JR": first and last name initials, ignoring the "Md." prefix */
export const initialsOf = (name: string) => {
  const parts = name.split(/\s+/).filter((p) => p && !/^md\.?$/i.test(p));
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
};
