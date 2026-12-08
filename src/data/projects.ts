/**
 * Portfolio projects.
 *
 * IMPORTANT: add only genuine Atherin projects. The portfolio page and the
 * home page "Selected work" section render automatically once entries exist.
 *
 * Example:
 * {
 *   slug: "acme-store",
 *   title: "Acme Store",
 *   category: "E-commerce",
 *   summary: "Online store with bKash and card payments.",
 *   technologies: ["WordPress", "WooCommerce"],
 *   image: "/projects/acme-store.webp",   // place file in /public/projects
 *   url: "https://acme.example",
 *   year: "2026",
 * }
 */
export interface Project {
  slug: string;
  title: string;
  category: string;
  summary: string;
  technologies: string[];
  image?: string;
  url?: string;
  year?: string;
}

export const projects: Project[] = [];
