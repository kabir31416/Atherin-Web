/**
 * Atherin team — the single source of truth for the /team page.
 *
 * ⚠️  PLACEHOLDER CONTENT. Every member below is a temporary demo profile:
 *     the names, biographies and portraits are NOT real Atherin employees.
 *     Replace each entry with a real team member before launch, then set
 *     `teamIsPlaceholder` to false to remove the on-page preview notice.
 *
 * To replace a member:
 *   1. Put their portrait in /public/team/ (4:5 portrait, ~800×1000 WebP, plus a
 *      ~480px-wide "-sm" version) and update `image.src` / `image.srcSm`.
 *   2. Edit name, role, intro, bio, expertise and socials.
 *   Empty social hrefs are not rendered, so leave them blank rather than guessing.
 */

export type TeamAccent = "orange" | "violet" | "pink" | "blue";
export type TeamSocialLabel = "LinkedIn" | "GitHub" | "Facebook" | "Instagram" | "X" | "Website";

export interface TeamMember {
  /** Stable id, also used for the URL hash (/team#member-01) */
  id: string;
  name: string;
  role: string;
  /** One or two sentences shown on the card */
  intro: string;
  /** Paragraphs shown in the profile dialog */
  bio: string[];
  expertise: string[];
  image: {
    /** ~800px wide, 4:5 */
    src: string;
    /** ~480px wide, 4:5 — used on small screens and in the card grid */
    srcSm: string;
    alt: string;
    /** CSS object-position, to keep faces in frame when cropped */
    position?: string;
  };
  socials: { label: TeamSocialLabel; href: string }[];
  /** Light colour used for this member's hover glow */
  accent: TeamAccent;
}

/** While true, /team shows a notice that the profiles are placeholders. */
export const teamIsPlaceholder = true;

export const team: TeamMember[] = [
  {
    id: "member-01",
    name: "Team Member 01",
    role: "Founder & Creative Director",
    intro: "Sets Atherin's creative and technical direction, and makes sure every project starts from the client's real goals.",
    bio: [
      "Placeholder biography. The founder shapes how Atherin works: how projects are scoped, how design and engineering decisions are made, and how clients are looked after from the first conversation to long-term support.",
      "Replace this text with the founder's own story, background and the work they care about most.",
    ],
    expertise: ["Creative direction", "Product strategy", "Client partnerships", "Brand"],
    image: {
      src: "/team/member-01.webp",
      srcSm: "/team/member-01-sm.webp",
      alt: "Placeholder portrait for Team Member 01",
      position: "50% 30%",
    },
    socials: [
      { label: "LinkedIn", href: "" },
      { label: "GitHub", href: "" },
    ],
    accent: "orange",
  },
  {
    id: "member-02",
    name: "Team Member 02",
    role: "Lead Software Engineer",
    intro: "Leads architecture and code quality across Atherin's web, mobile and custom software projects.",
    bio: [
      "Placeholder biography. The lead engineer owns technical decisions: system architecture, code review, security practices and the release process that keeps projects stable after launch.",
      "Replace this text with the engineer's real experience and favourite problems to solve.",
    ],
    expertise: ["System architecture", "TypeScript", "APIs", "Code review", "Security"],
    image: {
      src: "/team/member-02.webp",
      srcSm: "/team/member-02-sm.webp",
      alt: "Placeholder portrait for Team Member 02",
      position: "50% 25%",
    },
    socials: [
      { label: "LinkedIn", href: "" },
      { label: "GitHub", href: "" },
    ],
    accent: "violet",
  },
  {
    id: "member-03",
    name: "Team Member 03",
    role: "UI/UX Designer",
    intro: "Turns requirements into clear user flows, wireframes and polished interfaces that people enjoy using.",
    bio: [
      "Placeholder biography. The designer maps how people move through a product, tests ideas early with wireframes and prototypes, and builds the interface systems developers implement.",
      "Replace this text with the designer's real background, process and portfolio highlights.",
    ],
    expertise: ["User research", "Wireframing", "Interface design", "Design systems", "Prototyping"],
    image: {
      src: "/team/member-03.webp",
      srcSm: "/team/member-03-sm.webp",
      alt: "Placeholder portrait for Team Member 03",
      position: "50% 30%",
    },
    socials: [
      { label: "LinkedIn", href: "" },
      { label: "Website", href: "" },
    ],
    accent: "pink",
  },
  {
    id: "member-04",
    name: "Team Member 04",
    role: "Full-Stack Developer",
    intro: "Builds features end to end — from database and API to the interface your customers see.",
    bio: [
      "Placeholder biography. The full-stack developer works across the whole product: data models, server logic, integrations and responsive front ends, with tests along the way.",
      "Replace this text with the developer's real experience and the stacks they work with.",
    ],
    expertise: ["React", "Node.js", "Databases", "WordPress", "Integrations"],
    image: {
      src: "/team/member-04.webp",
      srcSm: "/team/member-04-sm.webp",
      alt: "Placeholder portrait for Team Member 04",
      position: "50% 22%",
    },
    socials: [
      { label: "GitHub", href: "" },
      { label: "LinkedIn", href: "" },
    ],
    accent: "blue",
  },
  {
    id: "member-05",
    name: "Team Member 05",
    role: "Mobile App Developer",
    intro: "Builds Android and iOS apps that feel at home on every device, from first release to app-store updates.",
    bio: [
      "Placeholder biography. The mobile developer turns designs into fast, reliable apps, handles device testing and store releases, and keeps apps up to date as platforms change.",
      "Replace this text with the developer's real experience and the apps they have shipped.",
    ],
    expertise: ["Android", "iOS", "Cross-platform", "App store releases", "Performance"],
    image: {
      src: "/team/member-05.webp",
      srcSm: "/team/member-05-sm.webp",
      alt: "Placeholder portrait for Team Member 05",
      position: "50% 22%",
    },
    socials: [
      { label: "LinkedIn", href: "" },
      { label: "GitHub", href: "" },
    ],
    accent: "violet",
  },
  {
    id: "member-06",
    name: "Team Member 06",
    role: "Digital Solutions Specialist",
    intro: "Helps businesses choose the right mix of domains, hosting, automation and tools — and keeps it running.",
    bio: [
      "Placeholder biography. The solutions specialist is the first technical point of contact: scoping needs, setting up domains, hosting and email, and automating the repetitive work that slows teams down.",
      "Replace this text with the specialist's real background and the clients they support.",
    ],
    expertise: ["Domains & hosting", "Business automation", "Server management", "Client support"],
    image: {
      src: "/team/member-06.webp",
      srcSm: "/team/member-06-sm.webp",
      alt: "Placeholder portrait for Team Member 06",
      position: "50% 25%",
    },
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
