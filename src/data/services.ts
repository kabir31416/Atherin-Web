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

export type ServiceCategoryId = "development" | "infrastructure" | "business" | "design-support";

export interface Service {
  slug: string;
  title: string;
  icon: LucideIcon;
  category: ServiceCategoryId;
  summary: string;
  description: string;
  deliverables: string[];
}

export interface ServiceCategory {
  id: ServiceCategoryId;
  index: string;
  title: string;
  intro: string;
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: "development",
    index: "01",
    title: "Development",
    intro: "Websites, web apps, mobile apps and bespoke software — engineered to be fast, secure and easy to grow.",
  },
  {
    id: "infrastructure",
    index: "02",
    title: "Infrastructure",
    intro: "The foundations your product runs on: your domain, reliable hosting and well-managed servers.",
  },
  {
    id: "business",
    index: "03",
    title: "Business Solutions",
    intro: "Systems that sell, save time and give you control — from online stores to automation and internal tools.",
  },
  {
    id: "design-support",
    index: "04",
    title: "Design & Care",
    intro: "Interfaces people enjoy using, and ongoing support so everything keeps running after launch.",
  },
];

export const services: Service[] = [
  {
    slug: "web-development",
    title: "Website Development",
    icon: Globe2,
    category: "development",
    summary: "Custom, responsive websites that load fast and turn visitors into customers.",
    description:
      "From company websites to landing pages, we design and build custom sites with clean code, strong SEO foundations and content you can manage yourself.",
    deliverables: ["Custom responsive design", "SEO-ready structure", "Performance optimisation", "Content management"],
  },
  {
    slug: "web-applications",
    title: "Web Application Development",
    icon: MonitorSmartphone,
    category: "development",
    summary: "Dashboards, portals and SaaS products built on modern, scalable stacks.",
    description:
      "We turn complex workflows into focused web applications — customer portals, booking systems, dashboards and SaaS platforms with secure authentication and clean APIs.",
    deliverables: ["Product & feature planning", "Secure authentication", "REST / API integrations", "Admin dashboards"],
  },
  {
    slug: "mobile-apps",
    title: "Android & iOS Apps",
    icon: Smartphone,
    category: "development",
    summary: "Native-quality mobile apps for Android and iOS from a single codebase.",
    description:
      "We build mobile apps that feel at home on every device — from MVPs to full products — and help you publish them to Google Play and the App Store.",
    deliverables: ["Android & iOS builds", "API & backend integration", "Push notifications", "Store publishing support"],
  },
  {
    slug: "custom-software",
    title: "Custom Software",
    icon: Code2,
    category: "development",
    summary: "Software shaped around how your business actually works.",
    description:
      "When off-the-shelf tools don't fit, we design and build software around your processes — with documentation, testing and room to scale.",
    deliverables: ["Requirements analysis", "System architecture", "Testing & QA", "Documentation & handover"],
  },
  {
    slug: "wordpress",
    title: "WordPress Development",
    icon: LayoutTemplate,
    category: "development",
    summary: "Custom WordPress themes, plugins and sites that are easy to edit.",
    description:
      "Tailored WordPress builds with custom themes and plugins, tuned for speed and security, so your team can update content without touching code.",
    deliverables: ["Custom themes", "Plugin development", "Speed & security hardening", "Editor training"],
  },
  {
    slug: "domain-registration",
    title: "Domain Registration",
    icon: Globe2,
    category: "infrastructure",
    summary: "Find, register and manage the right domain for your brand.",
    description:
      "Register new domains or transfer existing ones and manage DNS, renewals and billing from the Atherin client area.",
    deliverables: ["Registration & transfers", "DNS management", "Renewal management", "Client-area access"],
  },
  {
    slug: "web-hosting",
    title: "Web Hosting",
    icon: Server,
    category: "infrastructure",
    summary: "Fast NVMe hosting on LiteSpeed with free SSL included.",
    description:
      "Hosting plans built on NVMe storage and LiteSpeed web servers, with free SSL, unlimited bandwidth and support for Python, Node.js and Ruby.",
    deliverables: ["NVMe storage", "LiteSpeed web server", "Free SSL certificate", "Backups on Pro & Enterprise"],
  },
  {
    slug: "server-management",
    title: "Server Management",
    icon: ServerCog,
    category: "infrastructure",
    summary: "Set-up, deployment and upkeep of your servers and environments.",
    description:
      "We configure, deploy and maintain servers for your applications — environments, SSL, backups, updates and monitoring — so you can focus on the product.",
    deliverables: ["Server set-up & hardening", "Deployment pipelines", "Backups & updates", "Monitoring"],
  },
  {
    slug: "ecommerce",
    title: "E-commerce Solutions",
    icon: ShoppingBag,
    category: "business",
    summary: "Online stores with smooth checkout, payments and order management.",
    description:
      "We build online stores that are easy to shop and easy to run — product catalogues, payment gateway integration, inventory and order management.",
    deliverables: ["Store design & build", "Payment gateway integration", "Inventory & orders", "Analytics set-up"],
  },
  {
    slug: "business-automation",
    title: "Business Automation",
    icon: Workflow,
    category: "business",
    summary: "Automate repetitive work and connect the tools you already use.",
    description:
      "We identify repetitive tasks and automate them — integrating your tools, generating reports and connecting data so your team saves hours every week.",
    deliverables: ["Process mapping", "Tool & API integrations", "Automated reports", "Notifications & workflows"],
  },
  {
    slug: "erp-management-systems",
    title: "Custom ERP & Management Systems",
    icon: Boxes,
    category: "business",
    summary: "Inventory, HR, billing and operations — in one system built for you.",
    description:
      "Management systems designed around your operations: inventory, sales, accounts, HR and reporting, with role-based access for your team.",
    deliverables: ["Module planning", "Role-based access", "Reporting dashboards", "Data migration"],
  },
  {
    slug: "ui-ux-design",
    title: "UI/UX Design",
    icon: Palette,
    category: "design-support",
    summary: "Research-led interfaces that are clear, consistent and on-brand.",
    description:
      "From wireframes to polished interfaces and design systems, we design products that are intuitive to use and consistent across every screen.",
    deliverables: ["User flows & wireframes", "High-fidelity UI", "Interactive prototypes", "Design systems"],
  },
  {
    slug: "maintenance-support",
    title: "Maintenance & Technical Support",
    icon: LifeBuoy,
    category: "design-support",
    summary: "Updates, fixes and improvements that keep your product healthy.",
    description:
      "After launch we stay with you — security updates, bug fixes, backups, performance checks and new features as your business grows.",
    deliverables: ["Security updates", "Bug fixes", "Performance checks", "Feature improvements"],
  },
];

/** Services highlighted on the home page overview */
export const featuredServiceSlugs = [
  "web-development",
  "web-applications",
  "mobile-apps",
  "custom-software",
  "ecommerce",
  "business-automation",
];

