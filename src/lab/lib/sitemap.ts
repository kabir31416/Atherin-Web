export interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq?: string;
  priority?: string;
}

export interface SitemapReport {
  kind: "urlset" | "sitemapindex" | "text";
  entries: SitemapEntry[];
  issues: { level: "error" | "warn" | "info"; message: string }[];
}

const W3C_DATE = /^\d{4}(-\d{2}(-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?)?)?$/;
const FREQS = ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"];

export const parseSitemap = (text: string, sourceUrl?: string): SitemapReport => {
  const issues: SitemapReport["issues"] = [];
  const trimmed = text.trim();
  if (!trimmed) throw new Error("The sitemap is empty.");
  let kind: SitemapReport["kind"];
  let entries: SitemapEntry[] = [];

  if (!trimmed.startsWith("<")) {
    kind = "text";
    entries = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((loc) => ({ loc }));
  } else {
    const doc = new DOMParser().parseFromString(trimmed, "application/xml");
    const err = doc.querySelector("parsererror");
    if (err) throw new Error(`XML parse error: ${(err.textContent || "").split("\n")[0].slice(0, 200)}`);
    const root = doc.documentElement;
    if (root.localName === "urlset") kind = "urlset";
    else if (root.localName === "sitemapindex") kind = "sitemapindex";
    else throw new Error(`Root element is <${root.localName}>; expected <urlset> or <sitemapindex>.`);
    if (root.namespaceURI !== "http://www.sitemaps.org/schemas/sitemap/0.9")
      issues.push({ level: "warn", message: "Root element doesn't use the sitemaps.org 0.9 namespace." });
    const childTag = kind === "urlset" ? "url" : "sitemap";
    const text = (el: Element, tag: string) => Array.from(el.children).find((c) => c.localName === tag)?.textContent?.trim() || undefined;
    entries = Array.from(root.children)
      .filter((c) => c.localName === childTag)
      .map((el) => ({ loc: text(el, "loc") ?? "", lastmod: text(el, "lastmod"), changefreq: text(el, "changefreq"), priority: text(el, "priority") }));
  }

  if (!entries.length) issues.push({ level: "error", message: "No entries found." });
  if (entries.length > 50000) issues.push({ level: "error", message: `${entries.length} entries — the limit is 50,000 per sitemap.` });
  const bytes = new TextEncoder().encode(text).length;
  if (bytes > 50 * 1024 * 1024) issues.push({ level: "error", message: "Uncompressed size exceeds 50 MB." });

  let sourceHost: string | undefined;
  try {
    sourceHost = sourceUrl ? new URL(sourceUrl).host : undefined;
  } catch {
    /* ignore */
  }
  const seen = new Set<string>();
  const report = (msg: string, level: "error" | "warn" = "error") => {
    if (issues.length < 100) issues.push({ level, message: msg });
  };
  entries.forEach((e, i) => {
    const n = i + 1;
    if (!e.loc) report(`Entry ${n}: missing <loc>.`);
    else {
      let u: URL | null = null;
      try {
        u = new URL(e.loc);
      } catch {
        report(`Entry ${n}: "${e.loc.slice(0, 80)}" is not an absolute URL.`);
      }
      if (u) {
        if (!/^https?:$/.test(u.protocol)) report(`Entry ${n}: unsupported scheme ${u.protocol}`);
        if (sourceHost && u.host !== sourceHost) report(`Entry ${n}: ${u.host} differs from the sitemap host ${sourceHost}.`, "warn");
      }
      if (seen.has(e.loc)) report(`Entry ${n}: duplicate URL ${e.loc.slice(0, 80)}`, "warn");
      seen.add(e.loc);
    }
    if (e.lastmod && !W3C_DATE.test(e.lastmod)) report(`Entry ${n}: lastmod "${e.lastmod}" is not a W3C datetime.`);
    else if (e.lastmod && Date.parse(e.lastmod) > Date.now() + 86400000) report(`Entry ${n}: lastmod is in the future.`, "warn");
    if (e.changefreq && !FREQS.includes(e.changefreq)) report(`Entry ${n}: changefreq "${e.changefreq}" is not valid.`);
    if (e.priority && !(Number(e.priority) >= 0 && Number(e.priority) <= 1)) report(`Entry ${n}: priority must be 0.0–1.0.`);
  });
  return { kind, entries, issues };
};
