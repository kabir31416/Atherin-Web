export const FETCH_DIRECTIVES = [
  "default-src", "script-src", "style-src", "img-src", "font-src", "connect-src", "media-src",
  "object-src", "frame-src", "worker-src", "manifest-src", "child-src",
] as const;
export const OTHER_DIRECTIVES = ["base-uri", "form-action", "frame-ancestors"] as const;
export const ALL_DIRECTIVES = [...FETCH_DIRECTIVES, ...OTHER_DIRECTIVES] as const;
export type Directive = (typeof ALL_DIRECTIVES)[number];

export const KEYWORDS = ["'self'", "'none'", "'unsafe-inline'", "'unsafe-eval'", "'strict-dynamic'", "'wasm-unsafe-eval'", "data:", "blob:", "https:"] as const;

export type CspPolicy = Partial<Record<Directive, string[]>> & {
  upgradeInsecureRequests?: boolean;
  reportUri?: string;
};

/** Validate a single source expression; returns an error message or null. */
export const validateSource = (src: string): string | null => {
  if ((KEYWORDS as readonly string[]).includes(src)) return null;
  if (/^(self|none|unsafe-inline|unsafe-eval|strict-dynamic|wasm-unsafe-eval|unsafe-hashes|report-sample)$/i.test(src)) return `Keywords must be quoted: '${src}'.`;
  if (/^'(nonce-[A-Za-z0-9+/_-]+={0,2}|sha(256|384|512)-[A-Za-z0-9+/_-]+={0,2})'$/.test(src)) return null;
  if (/^[a-z][a-z0-9+.-]*:$/i.test(src)) return null; // scheme-source
  if (/^(https?:\/\/|wss?:\/\/)?(\*\.)?[a-z0-9-]+(\.[a-z0-9-]+)*(:(\d{1,5}|\*))?(\/[^\s;,]*)?$/i.test(src)) return null;
  if (src === "*") return null;
  return `"${src}" is not a valid source expression.`;
};

const sanitizeToken = (s: string) => s.replace(/[;,\s\r\n]/g, "");

export const buildCsp = (p: CspPolicy) => {
  const parts: string[] = [];
  for (const d of ALL_DIRECTIVES) {
    const v = p[d];
    if (!v || !v.length) continue;
    parts.push(`${d} ${v.map(sanitizeToken).filter(Boolean).join(" ")}`);
  }
  if (p.upgradeInsecureRequests) parts.push("upgrade-insecure-requests");
  if (p.reportUri) parts.push(`report-uri ${sanitizeToken(p.reportUri)}`);
  return parts.join("; ");
};

export interface CspFinding {
  level: "error" | "warn" | "info";
  message: string;
}

export const auditCsp = (p: CspPolicy): CspFinding[] => {
  const f: CspFinding[] = [];
  const eff = (d: Directive) => p[d] ?? (FETCH_DIRECTIVES.includes(d as never) ? p["default-src"] : undefined);
  const script = eff("script-src");
  if (!p["default-src"]) f.push({ level: "warn", message: "No default-src: unlisted fetch types are unrestricted." });
  if (!script) f.push({ level: "error", message: "Scripts are unrestricted (no script-src or default-src)." });
  if (script?.includes("'unsafe-inline'") && !script.some((s) => /^'(nonce|sha)/.test(s)) && !script.includes("'strict-dynamic'"))
    f.push({ level: "error", message: "script-src allows 'unsafe-inline', which defeats most XSS protection." });
  if (script?.includes("'unsafe-eval'")) f.push({ level: "warn", message: "script-src allows 'unsafe-eval' (eval/new Function)." });
  if (script?.some((s) => s === "*" || s === "https:" || s === "http:" || s === "data:"))
    f.push({ level: "error", message: "script-src allows a wildcard, scheme or data: source — any host can serve scripts." });
  const obj = eff("object-src");
  if (!obj || !obj.includes("'none'")) f.push({ level: "warn", message: "Set object-src 'none' to block plugin content." });
  if (!p["base-uri"]) f.push({ level: "warn", message: "Set base-uri 'self' or 'none' to prevent <base> tag injection." });
  if (!p["frame-ancestors"]) f.push({ level: "info", message: "No frame-ancestors: the page can be framed (clickjacking). frame-ancestors can't be set via <meta>." });
  if (!p["form-action"]) f.push({ level: "info", message: "No form-action: forms can post to any origin." });
  for (const d of ALL_DIRECTIVES) {
    const v = p[d];
    if (!v) continue;
    if (v.includes("'none'") && v.length > 1) f.push({ level: "warn", message: `${d}: 'none' is ignored when combined with other sources.` });
    for (const s of v) {
      const err = validateSource(s);
      if (err) f.push({ level: "error", message: `${d}: ${err}` });
    }
  }
  if (p.reportUri && !/^(https:\/\/|\/)/.test(p.reportUri)) f.push({ level: "warn", message: "report-uri should be an https:// URL or a path." });
  return f;
};

/** Parse an existing CSP header value back into a policy (used for “import”). */
export const parseCsp = (header: string): CspPolicy => {
  const p: CspPolicy = {};
  for (const raw of header.split(";")) {
    const [name, ...vals] = raw.trim().split(/\s+/);
    if (!name) continue;
    const n = name.toLowerCase();
    if (n === "upgrade-insecure-requests") p.upgradeInsecureRequests = true;
    else if (n === "report-uri") p.reportUri = vals[0];
    else if ((ALL_DIRECTIVES as readonly string[]).includes(n)) p[n as Directive] = vals;
  }
  return p;
};
