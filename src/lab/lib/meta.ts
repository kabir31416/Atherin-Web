/* Extract SEO / social metadata from HTML using an inert DOMParser document
 * (no scripts run, no subresources load). */

export interface MetaReport {
  title?: string;
  description?: string;
  canonical?: string;
  robots?: string;
  viewport?: string;
  lang?: string;
  charset?: string;
  themeColor?: string;
  icons: { rel: string; href: string; sizes?: string }[];
  og: Record<string, string>;
  twitter: Record<string, string>;
  alternates: { hreflang: string; href: string }[];
  jsonLdTypes: string[];
  issues: { level: "error" | "warn" | "info"; message: string }[];
}

const abs = (href: string | null | undefined, base?: string) => {
  if (!href) return undefined;
  try {
    return base ? new URL(href, base).href : href;
  } catch {
    return href;
  }
};

export const extractMeta = (html: string, baseUrl?: string): MetaReport => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const q = (sel: string) => doc.querySelector(sel);
  const metaContent = (attr: "name" | "property", key: string) =>
    Array.from(doc.querySelectorAll(`meta[${attr}]`)).find((m) => m.getAttribute(attr)!.toLowerCase() === key)?.getAttribute("content")?.trim() ?? undefined;

  const og: Record<string, string> = {};
  const twitter: Record<string, string> = {};
  doc.querySelectorAll("meta[property], meta[name]").forEach((m) => {
    const k = (m.getAttribute("property") || m.getAttribute("name") || "").toLowerCase();
    const v = m.getAttribute("content")?.trim();
    if (!v) return;
    if (k.startsWith("og:") && !(k in og)) og[k.slice(3)] = v;
    if (k.startsWith("twitter:") && !(k in twitter)) twitter[k.slice(8)] = v;
  });
  if (og.image) og.image = abs(og.image, baseUrl)!;
  if (twitter.image) twitter.image = abs(twitter.image, baseUrl)!;

  const jsonLdTypes: string[] = [];
  doc.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
    try {
      const data = JSON.parse(s.textContent || "");
      const collect = (d: unknown) => {
        if (Array.isArray(d)) d.forEach(collect);
        else if (d && typeof d === "object") {
          const t = (d as Record<string, unknown>)["@type"];
          if (t) jsonLdTypes.push(...(Array.isArray(t) ? t.map(String) : [String(t)]));
          const g = (d as Record<string, unknown>)["@graph"];
          if (g) collect(g);
        }
      };
      collect(data);
    } catch {
      jsonLdTypes.push("(invalid JSON-LD)");
    }
  });

  const r: MetaReport = {
    title: doc.querySelector("title")?.textContent?.trim() || undefined,
    description: metaContent("name", "description"),
    canonical: abs(q('link[rel~="canonical" i]')?.getAttribute("href"), baseUrl),
    robots: metaContent("name", "robots"),
    viewport: metaContent("name", "viewport"),
    lang: doc.documentElement.getAttribute("lang") || undefined,
    charset: q("meta[charset]")?.getAttribute("charset") || undefined,
    themeColor: metaContent("name", "theme-color"),
    icons: Array.from(doc.querySelectorAll('link[rel~="icon" i], link[rel~="apple-touch-icon" i]')).map((l) => ({
      rel: l.getAttribute("rel")!,
      href: abs(l.getAttribute("href"), baseUrl) ?? "",
      sizes: l.getAttribute("sizes") || undefined,
    })),
    og,
    twitter,
    alternates: Array.from(doc.querySelectorAll('link[rel~="alternate" i][hreflang]')).map((l) => ({
      hreflang: l.getAttribute("hreflang")!,
      href: abs(l.getAttribute("href"), baseUrl) ?? "",
    })),
    jsonLdTypes,
    issues: [],
  };

  const add = (level: "error" | "warn" | "info", message: string) => r.issues.push({ level, message });
  if (!r.title) add("error", "Missing <title>.");
  else if (r.title.length > 60) add("warn", `Title is ${r.title.length} characters; search results usually truncate around 60.`);
  else if (r.title.length < 15) add("info", "Title is very short.");
  if (!r.description) add("warn", "Missing meta description.");
  else if (r.description.length > 160) add("warn", `Description is ${r.description.length} characters; it may be truncated after ~160.`);
  else if (r.description.length < 50) add("info", "Description is short (under 50 characters).");
  if (!r.canonical) add("info", "No canonical URL.");
  if (r.robots && /noindex/i.test(r.robots)) add("warn", `robots meta is "${r.robots}" — this page asks not to be indexed.`);
  if (!r.viewport) add("warn", "No viewport meta tag — mobile rendering will be zoomed out.");
  if (!r.lang) add("info", "No lang attribute on <html>.");
  if (!og.title) add("info", "No og:title (social cards will fall back to <title>).");
  if (!og.image) add("warn", "No og:image — shared links will have no preview image.");
  else if (!/^https?:\/\//.test(og.image)) add("warn", "og:image should be an absolute URL.");
  if (!twitter.card) add("info", "No twitter:card (X/Twitter falls back to Open Graph with a small card).");
  if (r.jsonLdTypes.includes("(invalid JSON-LD)")) add("error", "A JSON-LD block contains invalid JSON.");
  return r;
};
