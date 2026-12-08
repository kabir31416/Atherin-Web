import type { LucideIcon } from "lucide-react";
import {
  Boxes,
  Code2,
  Globe2,
  LayoutTemplate,
  LifeBuoy,
  MonitorSmartphone,
  Palette,
  Server,
  ServerCog,
  ShoppingBag,
  Smartphone,
  Workflow,
} from "lucide-react";

export type ServiceGroupId = "software" | "web" | "mobile" | "cloud" | "automation" | "enterprise";

export interface Service {
  slug: string;
  title: string;
  icon: LucideIcon;
  group: ServiceGroupId;
  summary: string;
  description: string;
  deliverables: string[];
}

export interface ServiceGroup {
  id: ServiceGroupId;
  index: string;
  title: string;
  /** One-line summary for menus */
  tagline: string;
  intro: string;
  /** Pre-rendered 3D illustration in /public/3d */
  image: string;
  imageAlt: string;
}

/** The six service groups — the primary way services are organised. */
export const serviceGroups: ServiceGroup[] = [
  {
    id: "software",
    index: "01",
    title: "Software Development",
    tagline: "Custom software, UI/UX and long-term support",
    intro: "Bespoke software designed around how your business works — planned, designed, tested and supported for the long run.",
    image: "/3d/modules.webp",
    imageAlt: "Dark chrome modules connected by metal rods, highlighted in orange and violet",
  },
  {
    id: "web",
    index: "02",
    title: "Web & Digital Experiences",
    tagline: "Websites, web apps, WordPress and e-commerce",
    intro: "Fast, secure websites, web applications and online stores that look sharp and turn visitors into customers.",
    image: "/3d/browser.webp",
    imageAlt: "Floating dark browser window with interface blocks and an orange highlight",
  },
  {
    id: "mobile",
    index: "03",
    title: "Mobile Applications",
    tagline: "Android & iOS apps from one codebase",
    intro: "Mobile apps that feel at home on every device — from first MVP to full product and store release.",
    image: "/3d/phone.webp",
    imageAlt: "Smartphone showing an app interface, edged in warm light",
  },
  {
    id: "cloud",
    index: "04",
    title: "Cloud, Domain & Hosting",
    tagline: "Domains, NVMe hosting and server management",
    intro: "The infrastructure your product runs on: the right domain, fast hosting and well-managed servers.",
    image: "/3d/globe.webp",
    imageAlt: "Dark globe with silver grid lines and an orbiting ring with a violet satellite",
  },
  {
    id: "automation",
    index: "05",
    title: "Business Automation",
    tagline: "Workflows, integrations and automated reports",
    intro: "Connect the tools you already use and automate repetitive work, so your team can focus on what matters.",
    image: "/3d/flow.webp",
    imageAlt: "Chrome nodes linked by a metal pipeline, accented in violet and orange",
  },
  {
    id: "enterprise",
    index: "06",
    title: "Custom Enterprise Solutions",
    tagline: "ERP and management systems built for you",
    intro: "Secure, role-based management systems for inventory, sales, HR and reporting — engineered around your operations.",
    image: "/3d/shield.webp",
    imageAlt: "Chrome shield with an orange padlock at its core",
  },
];

export const services: Service[] = [
  {
    slug: "web-development",
    title: "Website Development",
    icon: Globe2,
    group: "web",
    summary: "Custom, responsive websites that load fast and turn visitors into customers.",
    description:
      "From company websites to landing pages, we design and build custom sites with clean code, strong SEO foundations and content you can manage yourself.",
    deliverables: ["Custom responsive design", "SEO-ready structure", "Performance optimisation", "Content management"],
  },
  {
    slug: "web-applications",
    title: "Web Application Development",
    icon: MonitorSmartphone,
    group: "web",
    summary: "Dashboards, portals and SaaS products built on modern, scalable stacks.",
    description:
      "We turn complex workflows into focused web applications — customer portals, booking systems, dashboards and SaaS platforms with secure authentication and clean APIs.",
    deliverables: ["Product & feature planning", "Secure authentication", "REST / API integrations", "Admin dashboards"],
  },
  {
    slug: "mobile-apps",
    title: "Android & iOS Apps",
    icon: Smartphone,
    group: "mobile",
    summary: "Native-quality mobile apps for Android and iOS from a single codebase.",
    description:
      "We build mobile apps that feel at home on every device — from MVPs to full products — and help you publish them to Google Play and the App Store.",
    deliverables: ["Android & iOS builds", "API & backend integration", "Push notifications", "Store publishing support"],
  },
  {
    slug: "custom-software",
    title: "Custom Software",
    icon: Code2,
    group: "software",
    summary: "Software shaped around how your business actually works.",
    description:
      "When off-the-shelf tools don't fit, we design and build software around your processes — with documentation, testing and room to scale.",
    deliverables: ["Requirements analysis", "System architecture", "Testing & QA", "Documentation & handover"],
  },
  {
    slug: "wordpress",
    title: "WordPress Development",
    icon: LayoutTemplate,
    group: "web",
    summary: "Custom WordPress themes, plugins and sites that are easy to edit.",
    description:
      "Tailored WordPress builds with custom themes and plugins, tuned for speed and security, so your team can update content without touching code.",
    deliverables: ["Custom themes", "Plugin development", "Speed & security hardening", "Editor training"],
  },
  {
    slug: "domain-registration",
    title: "Domain Registration",
    icon: Globe2,
    group: "cloud",
    summary: "Find, register and manage the right domain for your brand.",
    description:
      "Register new domains or transfer existing ones and manage DNS, renewals and billing from the Atherin client area.",
    deliverables: ["Registration & transfers", "DNS management", "Renewal management", "Client-area access"],
  },
  {
    slug: "web-hosting",
    title: "Web Hosting",
    icon: Server,
    group: "cloud",
    summary: "Fast NVMe hosting on LiteSpeed with free SSL included.",
    description:
      "Hosting plans built on NVMe storage and LiteSpeed web servers, with free SSL, unlimited bandwidth and support for Python, Node.js and Ruby.",
    deliverables: ["NVMe storage", "LiteSpeed web server", "Free SSL certificate", "Backups on Pro & Enterprise"],
  },
  {
    slug: "server-management",
    title: "Server Management",
    icon: ServerCog,
    group: "cloud",
    summary: "Set-up, deployment and upkeep of your servers and environments.",
    description:
      "We configure, deploy and maintain servers for your applications — environments, SSL, backups, updates and monitoring — so you can focus on the product.",
    deliverables: ["Server set-up & hardening", "Deployment pipelines", "Backups & updates", "Monitoring"],
  },
  {
    slug: "ecommerce",
    title: "E-commerce Solutions",
    icon: ShoppingBag,
    group: "web",
    summary: "Online stores with smooth checkout, payments and order management.",
    description:
      "We build online stores that are easy to shop and easy to run — product catalogues, payment gateway integration, inventory and order management.",
    deliverables: ["Store design & build", "Payment gateway integration", "Inventory & orders", "Analytics set-up"],
  },
  {
    slug: "business-automation",
    title: "Business Automation",
    icon: Workflow,
    group: "automation",
    summary: "Automate repetitive work and connect the tools you already use.",
    description:
      "We identify repetitive tasks and automate them — integrating your tools, generating reports and connecting data so your team saves hours every week.",
    deliverables: ["Process mapping", "Tool & API integrations", "Automated reports", "Notifications & workflows"],
  },
  {
    slug: "erp-management-systems",
    title: "Custom ERP & Management Systems",
    icon: Boxes,
    group: "enterprise",
    summary: "Inventory, HR, billing and operations — in one system built for you.",
    description:
      "Management systems designed around your operations: inventory, sales, accounts, HR and reporting, with role-based access for your team.",
    deliverables: ["Module planning", "Role-based access", "Reporting dashboards", "Data migration"],
  },
  {
    slug: "ui-ux-design",
    title: "UI/UX Design",
    icon: Palette,
    group: "software",
    summary: "Research-led interfaces that are clear, consistent and on-brand.",
    description:
      "From wireframes to polished interfaces and design systems, we design products that are intuitive to use and consistent across every screen.",
    deliverables: ["User flows & wireframes", "High-fidelity UI", "Interactive prototypes", "Design systems"],
  },
  {
    slug: "maintenance-support",
    title: "Maintenance & Technical Support",
    icon: LifeBuoy,
    group: "software",
    summary: "Updates, fixes and improvements that keep your product healthy.",
    description:
      "After launch we stay with you — security updates, bug fixes, backups, performance checks and new features as your business grows.",
    deliverables: ["Security updates", "Bug fixes", "Performance checks", "Feature improvements"],
  },
];

export const servicesInGroup = (id: ServiceGroupId) => services.filter((s) => s.group === id);
