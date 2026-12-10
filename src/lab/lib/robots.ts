/* robots.txt parsing and matching per RFC 9309 (longest match wins; Allow wins ties). */

export interface RobotsRule {
  type: "allow" | "disallow";
  path: string;
  line: number;
}
export interface RobotsGroup {
  agents: string[];
  rules: RobotsRule[];
  crawlDelay?: number;
}
export interface RobotsFile {
  groups: RobotsGroup[];
  sitemaps: string[];
  issues: { line: number; message: string }[];
}

export const parseRobots = (text: string): RobotsFile => {
  const groups: RobotsGroup[] = [];
  const sitemaps: string[] = [];
  const issues: RobotsFile["issues"] = [];
  let current: RobotsGroup | null = null;
  let lastWasAgent = false;
  text.split(/\r\n|\r|\n/).forEach((rawLine, i) => {
    const line = i + 1;
    const content = rawLine.replace(/#.*$/, "").trim();
    if (!content) return;
    const m = /^([A-Za-z-]+)\s*:\s*(.*)$/.exec(content);
    if (!m) {
      issues.push({ line, message: `Unrecognised line: "${content.slice(0, 60)}"` });
      return;
    }
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      return;
    }
    lastWasAgent = false;
    if (key === "sitemap") {
      sitemaps.push(value);
      return;
    }
    if (key === "allow" || key === "disallow") {
      if (!current) {
        issues.push({ line, message: `${m[1]} before any User-agent line is ignored.` });
        return;
      }
      if (value && !value.startsWith("/") && !value.startsWith("*")) issues.push({ line, message: `Path "${value}" should start with "/".` });
      current.rules.push({ type: key, path: value, line });
      return;
    }
    if (key === "crawl-delay") {
      if (current) current.crawlDelay = Number(value);
      issues.push({ line, message: "Crawl-delay is non-standard (ignored by Google)." });
      return;
    }
    if (key === "host" || key === "noindex" || key === "clean-param") {
      issues.push({ line, message: `"${m[1]}" is non-standard and ignored by most crawlers.` });
      return;
    }
    issues.push({ line, message: `Unknown directive "${m[1]}".` });
  });
  return { groups, sitemaps, issues };
};

/** Convert a robots path pattern (with * and $) to a RegExp anchored at the start. */
const patternToRegex = (pattern: string) => {
  const anchored = pattern.endsWith("$");
  const body = (anchored ? pattern.slice(0, -1) : pattern)
    .split("*")
    .map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${body}${anchored ? "$" : ""}`);
};

/** Normalise percent-encoding case so /a%2fb and /a%2Fb compare equal. */
const normPath = (p: string) => p.replace(/%[0-9a-f]{2}/gi, (m) => m.toUpperCase());

export const selectGroup = (file: RobotsFile, userAgent: string) => {
  const ua = userAgent.toLowerCase().trim();
  // RFC 9309: match the product token (case-insensitive); merge all matching groups
  const token = ua.split("/")[0];
  const specific = file.groups.filter((g) => g.agents.some((a) => a !== "*" && token && (token === a || token.startsWith(a))));
  if (specific.length) {
    const longest = Math.max(...specific.flatMap((g) => g.agents.filter((a) => token.startsWith(a)).map((a) => a.length)));
    const best = specific.filter((g) => g.agents.some((a) => a.length === longest && token.startsWith(a)));
    return { agent: best[0].agents.find((a) => a.length === longest)!, rules: best.flatMap((g) => g.rules) };
  }
  const star = file.groups.filter((g) => g.agents.includes("*"));
  return star.length ? { agent: "*", rules: star.flatMap((g) => g.rules) } : null;
};

export interface RobotsVerdict {
  allowed: boolean;
  agent: string | null;
  rule: RobotsRule | null;
}

export const isAllowed = (file: RobotsFile, userAgent: string, urlOrPath: string): RobotsVerdict => {
  let path = urlOrPath.trim() || "/";
  try {
    const u = new URL(path);
    path = u.pathname + u.search;
  } catch {
    if (!path.startsWith("/")) path = `/${path}`;
  }
  path = normPath(path);
  if (path === "/robots.txt") return { allowed: true, agent: null, rule: null };
  const group = selectGroup(file, userAgent);
  if (!group) return { allowed: true, agent: null, rule: null };
  let best: RobotsRule | null = null;
  for (const r of group.rules) {
    if (!r.path) continue; // empty Disallow = allow all
    if (!patternToRegex(normPath(r.path)).test(path)) continue;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.type === "allow")) best = r;
  }
  return { allowed: !best || best.type === "allow", agent: group.agent, rule: best };
};
