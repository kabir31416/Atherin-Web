/**
 * Atherin Developer Lab — tool registry.
 * One entry per tool: metadata for the directory, search, routing (/tools/:slug)
 * and the privacy indicator, plus a lazy loader for the tool's UI.
 */
import type { ComponentType } from "react";

export type CategoryId = "developer" | "auth" | "website" | "security" | "network" | "design";

/**
 * browser — runs entirely in the browser; input never leaves the device.
 * server  — needs network access the browser can't do (DNS, TLS, cross-origin HTTP);
 *           a minimal request goes to the Atherin Lab API.
 * hybrid  — works locally on pasted content, or fetches a URL via the Lab API.
 */
export type Processing = "browser" | "server" | "hybrid";

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
}

export interface ToolMeta {
  slug: string;
  name: string;
  category: CategoryId;
  /** One line for cards & search results */
  summary: string;
  /** Page description (also meta description) */
  description: string;
  processing: Processing;
  /** What is sent to the server (server / hybrid tools) */
  transmits?: string;
  keywords: string[];
  load: () => Promise<{ default: ComponentType }>;
}

export const categories: Category[] = [
  { id: "developer", name: "Developer Essentials", blurb: "Format, encode, compare and generate everyday developer data." },
  { id: "auth", name: "API & Authentication", blurb: "Inspect tokens, hash data and create strong credentials." },
  { id: "website", name: "Website & SEO", blurb: "Check how search engines and social platforms see a site." },
  { id: "security", name: "Cybersecurity", blurb: "Audit headers, certificates, DNS and email authentication." },
  { id: "network", name: "Domain & Network", blurb: "Addresses, registration data and subnet maths." },
  { id: "design", name: "Frontend & Design", blurb: "Colours, gradients, shadows and QR codes for the front end." },
];

export const tools: ToolMeta[] = [
  /* ---------------- Developer Essentials ---------------- */
  {
    slug: "json-formatter",
    name: "JSON Formatter & Validator",
    category: "developer",
    summary: "Pretty-print, minify, sort and validate JSON with exact error positions.",
    description: "Format, minify and validate JSON. Pinpoints syntax errors by line and column, sorts keys and reports structure stats.",
    processing: "browser",
    keywords: ["json", "pretty", "beautify", "minify", "validate", "lint"],
    load: () => import("./tools/JsonFormatter"),
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    category: "developer",
    summary: "Live JavaScript regex matching with groups and replace preview.",
    description: "Test JavaScript regular expressions with live highlighting, capture groups, named groups and a replacement preview. Runs in an isolated worker with a timeout.",
    processing: "browser",
    keywords: ["regex", "regexp", "regular expression", "match", "replace", "pattern"],
    load: () => import("./tools/RegexTester"),
  },
  {
    slug: "base64",
    name: "Base64 Encoder / Decoder",
    category: "developer",
    summary: "Encode and decode Base64 / Base64URL text and files (UTF-8 safe).",
    description: "Encode and decode Base64 and Base64URL. UTF-8 safe for text, and converts local files to Base64 or data URIs without uploading them.",
    processing: "browser",
    keywords: ["base64", "base64url", "encode", "decode", "data uri", "file"],
    load: () => import("./tools/Base64Tool"),
  },
  {
    slug: "url-encoder",
    name: "URL Encoder / Decoder",
    category: "developer",
    summary: "Percent-encode or decode URLs and components; inspect query strings.",
    description: "Percent-encode and decode full URLs or individual components, and break a URL down into its parts and query parameters.",
    processing: "browser",
    keywords: ["url", "uri", "percent", "encode", "decode", "query string", "parse"],
    load: () => import("./tools/UrlTool"),
  },
  {
    slug: "html-entities",
    name: "HTML Entity Encoder",
    category: "developer",
    summary: "Escape and unescape HTML entities, named or numeric.",
    description: "Escape text for safe use in HTML (minimal, named or numeric entities) and decode any HTML entities back to text.",
    processing: "browser",
    keywords: ["html", "entities", "escape", "unescape", "xss", "encode"],
    load: () => import("./tools/HtmlEntities"),
  },
  {
    slug: "diff-checker",
    name: "Code Diff Checker",
    category: "developer",
    summary: "Compare two texts by line, word or character; export a unified patch.",
    description: "Compare two versions of code or text line by line, word by word or character by character, and download the result as a unified diff patch.",
    processing: "browser",
    keywords: ["diff", "compare", "patch", "changes", "merge", "text compare"],
    load: () => import("./tools/DiffChecker"),
  },
  {
    slug: "uuid-generator",
    name: "UUID Generator",
    category: "developer",
    summary: "Generate v4 and time-ordered v7 UUIDs in bulk; inspect existing ones.",
    description: "Generate cryptographically random UUID v4 or time-ordered UUID v7 in bulk, and inspect any UUID's version, variant and embedded timestamp.",
    processing: "browser",
    keywords: ["uuid", "guid", "v4", "v7", "random", "id", "generate"],
    load: () => import("./tools/UuidGenerator"),
  },
  {
    slug: "timestamp-converter",
    name: "Unix Timestamp Converter",
    category: "developer",
    summary: "Convert between Unix time (s/ms/µs/ns) and human-readable dates.",
    description: "Convert Unix timestamps in seconds, milliseconds, microseconds or nanoseconds to dates in any time zone — and dates back to Unix time.",
    processing: "browser",
    keywords: ["unix", "epoch", "timestamp", "date", "time", "iso 8601", "timezone"],
    load: () => import("./tools/TimestampConverter"),
  },

  /* ---------------- API & Authentication ---------------- */
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    category: "auth",
    summary: "Decode JWT header & claims, check expiry and verify signatures locally.",
    description: "Decode JSON Web Tokens, explain registered claims and expiry, flag risky algorithms and verify HS/RS/PS/ES signatures — entirely in your browser.",
    processing: "browser",
    keywords: ["jwt", "token", "bearer", "decode", "verify", "claims", "oauth", "jws"],
    load: () => import("./tools/JwtDecoder"),
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    category: "auth",
    summary: "MD5, SHA-1, SHA-2, SHA-3 and HMAC for text or local files.",
    description: "Compute MD5, SHA-1, SHA-2 and SHA-3 digests and HMACs of text or local files, in hex or Base64. Files are read locally and never uploaded.",
    processing: "browser",
    keywords: ["hash", "md5", "sha1", "sha256", "sha512", "sha3", "hmac", "checksum"],
    load: () => import("./tools/HashGenerator"),
  },
  {
    slug: "password-generator",
    name: "Secure Password Generator",
    category: "auth",
    summary: "Unbiased, cryptographically random passwords with entropy estimate.",
    description: "Generate strong passwords with the browser's cryptographic random generator, unbiased character selection and a live entropy estimate.",
    processing: "browser",
    keywords: ["password", "generator", "random", "secure", "entropy", "credentials"],
    load: () => import("./tools/PasswordGenerator"),
  },
  {
    slug: "password-strength",
    name: "Password Strength Analyzer",
    category: "auth",
    summary: "Realistic strength scoring with crack-time estimates and advice.",
    description: "Estimate password strength with zxcvbn pattern matching (dictionaries, keyboard walks, dates, repeats), crack-time estimates and concrete advice. Nothing is sent anywhere.",
    processing: "browser",
    keywords: ["password", "strength", "zxcvbn", "entropy", "crack time", "audit"],
    load: () => import("./tools/PasswordStrength"),
  },

  /* ---------------- Website & SEO ---------------- */
  {
    slug: "meta-tags",
    name: "Meta Tag Preview",
    category: "website",
    summary: "Audit title, description, Open Graph & X cards with live previews.",
    description: "Inspect a page's SEO and social meta tags and preview how it appears in search results and social shares. Paste HTML (local) or fetch a URL.",
    processing: "hybrid",
    transmits: "Only the URL you enter. The Lab API fetches that page and returns its <head> section; nothing is stored.",
    keywords: ["meta", "seo", "open graph", "og", "twitter card", "title", "description", "preview"],
    load: () => import("./tools/MetaTags"),
  },
  {
    slug: "robots-txt",
    name: "Robots.txt Checker",
    category: "website",
    summary: "Parse robots.txt and test whether a crawler may fetch a path.",
    description: "Parse a robots.txt file, list its groups and sitemaps, flag problems and test whether a given crawler may fetch a URL path (Google matching rules).",
    processing: "hybrid",
    transmits: "Only the site address. The Lab API fetches /robots.txt at that site's origin (max 512 KB); nothing is stored.",
    keywords: ["robots", "robots.txt", "crawler", "googlebot", "disallow", "seo"],
    load: () => import("./tools/RobotsChecker"),
  },
  {
    slug: "sitemap-checker",
    name: "Sitemap Checker",
    category: "website",
    summary: "Validate XML sitemaps and sitemap indexes.",
    description: "Validate an XML sitemap or sitemap index: structure, URL count and limits, invalid or duplicate URLs, lastmod formats and mixed hosts.",
    processing: "hybrid",
    transmits: "Only the sitemap URL. The Lab API fetches that XML file (max 5 MB); nothing is stored.",
    keywords: ["sitemap", "xml", "seo", "index", "urlset", "lastmod"],
    load: () => import("./tools/SitemapChecker"),
  },
  {
    slug: "redirect-checker",
    name: "Redirect Checker",
    category: "website",
    summary: "Trace every hop of a redirect chain with status codes.",
    description: "Follow a URL's redirect chain hop by hop and see each status code and Location, with warnings for loops, long chains and HTTPS downgrades.",
    processing: "server",
    transmits: "Only the URL. The Lab API requests it (and each redirect target) without cookies or credentials; nothing is stored.",
    keywords: ["redirect", "301", "302", "chain", "http status", "location", "seo"],
    load: () => import("./tools/RedirectChecker"),
  },

  /* ---------------- Cybersecurity ---------------- */
  {
    slug: "security-headers",
    name: "Security Headers Checker",
    category: "security",
    summary: "Grade HSTS, CSP, framing, MIME and isolation headers.",
    description: "Check a site's HTTP security headers — HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and more — with a grade and fixes.",
    processing: "server",
    transmits: "Only the URL. The Lab API requests it once (following redirects) and returns the response headers; nothing is stored.",
    keywords: ["security headers", "hsts", "csp", "x-frame-options", "nosniff", "referrer-policy", "audit"],
    load: () => import("./tools/SecurityHeaders"),
  },
  {
    slug: "ssl-checker",
    name: "SSL Certificate Checker",
    category: "security",
    summary: "Inspect a server's TLS certificate, chain, expiry and protocol.",
    description: "Connect to a server over TLS and inspect its certificate: validity and expiry, issuer, subject alternative names, chain, protocol version and cipher.",
    processing: "server",
    transmits: "Only the hostname and port. The Lab API opens a TLS handshake to it; nothing is stored.",
    keywords: ["ssl", "tls", "certificate", "https", "expiry", "chain", "x509"],
    load: () => import("./tools/SslChecker"),
  },
  {
    slug: "dns-lookup",
    name: "DNS Lookup",
    category: "security",
    summary: "Query A, AAAA, CNAME, MX, TXT, NS, SOA and CAA records.",
    description: "Look up a domain's DNS records — A, AAAA, CNAME, MX, TXT, NS, SOA and CAA — from public resolvers.",
    processing: "server",
    transmits: "Only the domain name and record types. The Lab API queries public DNS resolvers; nothing is stored.",
    keywords: ["dns", "lookup", "a record", "mx", "txt", "ns", "cname", "caa", "dig"],
    load: () => import("./tools/DnsLookup"),
  },
  {
    slug: "email-auth",
    name: "SPF / DKIM / DMARC Checker",
    category: "security",
    summary: "Validate a domain's email authentication records.",
    description: "Check a domain's SPF (with include lookups counted), DKIM selectors and DMARC policy, and get clear warnings and recommendations.",
    processing: "server",
    transmits: "Only the domain and any DKIM selectors you enter. The Lab API reads public DNS TXT records; nothing is stored.",
    keywords: ["spf", "dkim", "dmarc", "email", "dns", "spoofing", "deliverability"],
    load: () => import("./tools/EmailAuth"),
  },
  {
    slug: "csp-generator",
    name: "CSP Generator",
    category: "security",
    summary: "Build a Content-Security-Policy header with live warnings.",
    description: "Build a Content-Security-Policy directive by directive, with risk warnings, and copy it as an HTTP header, meta tag or server config snippet.",
    processing: "browser",
    keywords: ["csp", "content security policy", "header", "xss", "nonce", "policy"],
    load: () => import("./tools/CspGenerator"),
  },

  /* ---------------- Domain & Network ---------------- */
  {
    slug: "my-ip",
    name: "Public IP Checker",
    category: "network",
    summary: "See the public IP address your requests come from.",
    description: "See the public IP address and IP version your requests reach the internet from, as observed by the Atherin Lab API.",
    processing: "server",
    transmits: "No input. The Lab API reads the address your request arrives from and returns it; it is not stored.",
    keywords: ["ip", "public ip", "my ip", "ipv4", "ipv6", "address"],
    load: () => import("./tools/PublicIp"),
  },
  {
    slug: "whois",
    name: "WHOIS Lookup",
    category: "network",
    summary: "Registration data via RDAP: registrar, dates, status, nameservers.",
    description: "Look up a domain's registration data through RDAP (the modern WHOIS): registrar, creation and expiry dates, status codes and nameservers.",
    processing: "server",
    transmits: "Only the domain name. The Lab API queries the registry's public RDAP service; nothing is stored.",
    keywords: ["whois", "rdap", "domain", "registrar", "expiry", "registration"],
    load: () => import("./tools/WhoisLookup"),
  },
  {
    slug: "subnet-calculator",
    name: "Subnet Calculator",
    category: "network",
    summary: "IPv4 & IPv6 CIDR maths: ranges, masks, hosts and splits.",
    description: "Calculate IPv4 and IPv6 subnets: network and broadcast addresses, usable range, masks, host counts and subnet splits.",
    processing: "browser",
    keywords: ["subnet", "cidr", "ipv4", "ipv6", "netmask", "network", "calculator"],
    load: () => import("./tools/SubnetCalculator"),
  },

  /* ---------------- Frontend & Design ---------------- */
  {
    slug: "color-converter",
    name: "Color Converter",
    category: "design",
    summary: "HEX, RGB, HSL, HWB, OKLCH and CMYK with WCAG contrast.",
    description: "Convert colours between HEX, RGB, HSL, HWB, OKLCH and CMYK, and check WCAG contrast against any background.",
    processing: "browser",
    keywords: ["color", "colour", "hex", "rgb", "hsl", "oklch", "contrast", "wcag"],
    load: () => import("./tools/ColorConverter"),
  },
  {
    slug: "gradient-generator",
    name: "CSS Gradient Generator",
    category: "design",
    summary: "Design linear, radial and conic gradients visually.",
    description: "Design linear, radial and conic CSS gradients with any number of colour stops and copy production-ready CSS.",
    processing: "browser",
    keywords: ["gradient", "css", "linear-gradient", "radial", "conic", "background"],
    load: () => import("./tools/GradientGenerator"),
  },
  {
    slug: "box-shadow",
    name: "Box Shadow Generator",
    category: "design",
    summary: "Layered CSS box-shadows with a live preview.",
    description: "Compose layered CSS box-shadows — offset, blur, spread, colour, inset — with a live preview, and copy the CSS.",
    processing: "browser",
    keywords: ["box-shadow", "shadow", "css", "elevation", "inset"],
    load: () => import("./tools/BoxShadowGenerator"),
  },
  {
    slug: "qr-code",
    name: "QR Code Generator",
    category: "design",
    summary: "QR codes for text, URLs and Wi-Fi — PNG & SVG export.",
    description: "Generate QR codes for text, URLs and Wi-Fi networks, choose colours and error correction, and download them as PNG or SVG.",
    processing: "browser",
    keywords: ["qr", "qr code", "barcode", "wifi", "url", "svg", "png"],
    load: () => import("./tools/QrCodeGenerator"),
  },
];

export const toolBySlug = (slug: string) => tools.find((t) => t.slug === slug);
export const categoryById = (id: CategoryId) => categories.find((c) => c.id === id)!;
export const toolsInCategory = (id: CategoryId) => tools.filter((t) => t.category === id);

/** Simple ranked search over name, summary and keywords. */
export const searchTools = (query: string, list: ToolMeta[] = tools) => {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  const terms = q.split(/\s+/);
  return list
    .map((t) => {
      const hay = [t.name, t.summary, t.keywords.join(" "), categoryById(t.category).name].join(" ").toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (!hay.includes(term)) return null;
        if (t.name.toLowerCase().includes(term)) score += 3;
        if (t.keywords.some((k) => k.startsWith(term))) score += 2;
        score += 1;
      }
      return { t, score };
    })
    .filter((x): x is { t: ToolMeta; score: number } => x !== null)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.t);
};
