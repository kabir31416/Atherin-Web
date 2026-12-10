import { describe, expect, it } from "vitest";
import { generateKeyPairSync } from "node:crypto";
import { isAllowed, parseRobots } from "../robots";
import { analyzeSecurityHeaders } from "../headers";
import { countLookups, parseDkim, parseDmarc, parseSpf, pickSpf, rsaBitsFromSpki } from "../email-auth";
import { auditCsp, buildCsp, parseCsp, validateSource } from "../csp";
import { normalizeDomain, normalizeHttpUrl } from "../validate";

describe("robots", () => {
  const f = parseRobots(`# comment
User-agent: *
Disallow: /admin/
Allow: /admin/public/
Disallow: /*.pdf$
Disallow: /search?

User-agent: Googlebot
User-agent: Bingbot
Disallow: /nogoogle
Crawl-delay: 5

Sitemap: https://ex.com/sitemap.xml
Foo: bar`);
  it("parses groups, sitemaps and issues", () => {
    expect(f.groups).toHaveLength(2);
    expect(f.groups[1].agents).toEqual(["googlebot", "bingbot"]);
    expect(f.sitemaps).toEqual(["https://ex.com/sitemap.xml"]);
    expect(f.issues.map((i) => i.message).join(" ")).toMatch(/Crawl-delay/);
    expect(f.issues.map((i) => i.message).join(" ")).toMatch(/Unknown directive "Foo"/);
  });
  it("applies longest match with allow precedence", () => {
    expect(isAllowed(f, "SomeBot", "/admin/x").allowed).toBe(false);
    expect(isAllowed(f, "SomeBot", "/admin/public/x").allowed).toBe(true);
    expect(isAllowed(f, "SomeBot", "/file.pdf").allowed).toBe(false);
    expect(isAllowed(f, "SomeBot", "/file.pdf?x").allowed).toBe(true);
    expect(isAllowed(f, "SomeBot", "https://ex.com/search?q=1").allowed).toBe(false);
    // Googlebot uses only its own group
    expect(isAllowed(f, "Googlebot/2.1", "/admin/x").allowed).toBe(true);
    expect(isAllowed(f, "googlebot", "/nogoogle/a").allowed).toBe(false);
    expect(isAllowed(f, "x", "/robots.txt").allowed).toBe(true);
    const tie = parseRobots("User-agent: *\nDisallow: /p\nAllow: /p");
    expect(isAllowed(tie, "a", "/p").allowed).toBe(true);
    expect(isAllowed(parseRobots("User-agent: *\nDisallow:"), "a", "/x").allowed).toBe(true);
  });
});

describe("security headers", () => {
  it("grades a strong config A+", () => {
    const r = analyzeSecurityHeaders(
      {
        "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
        "content-security-policy": "default-src 'self'; script-src 'self' 'nonce-abc'; frame-ancestors 'none'",
        "x-content-type-options": "nosniff",
        "referrer-policy": "strict-origin-when-cross-origin",
        "permissions-policy": "camera=()",
        "set-cookie": ["sid=<redacted>; Path=/; Secure; HttpOnly; SameSite=Lax"],
      },
      true,
    );
    expect(r.grade).toBe("A+");
    expect(r.checks.find((c) => c.header.startsWith("Cookie"))?.status).toBe("pass");
  });
  it("grades a bare site F and flags disclosure", () => {
    const r = analyzeSecurityHeaders({ server: "Apache/2.4.1", "x-powered-by": "PHP/8", "set-cookie": "a=1" }, false);
    expect(r.grade).toBe("F");
    expect(r.checks.filter((c) => c.status === "warn").map((c) => c.header)).toEqual(expect.arrayContaining(["Server", "X-Powered-By", "Cookie “a”"]));
    const weak = analyzeSecurityHeaders({ "strict-transport-security": "max-age=300", "content-security-policy": "script-src 'self' 'unsafe-inline'" }, true);
    expect(weak.checks.find((c) => c.header === "Strict-Transport-Security")?.status).toBe("warn");
    expect(weak.checks.find((c) => c.header === "Content-Security-Policy")?.status).toBe("warn");
  });
});

describe("email auth", () => {
  it("parses SPF", () => {
    const s = parseSpf("v=spf1 ip4:192.0.2.0/24 include:_spf.google.com a mx ~all");
    expect(s.terms.map((t) => t.mechanism)).toEqual(["ip4", "include", "a", "mx", "all"]);
    expect(countLookups(s)).toBe(3);
    expect(s.findings.some((f) => f.level === "pass")).toBe(true);
    expect(parseSpf("v=spf1 +all").findings[0].level).toBe("error");
    expect(parseSpf("v=spf1 -all ip4:1.2.3.4").findings.some((f) => /never evaluated/.test(f.message))).toBe(true);
    expect(parseSpf("v=spf1 bogus -all").findings.some((f) => /Unknown term/.test(f.message))).toBe(true);
    expect(pickSpf(["google-site-verification=x", "v=spf1 -all"])).toEqual(["v=spf1 -all"]);
  });
  it("parses DMARC", () => {
    const d = parseDmarc("v=DMARC1; p=reject; rua=mailto:dmarc@ex.com; pct=50");
    expect(d.tags.p).toBe("reject");
    expect(d.findings.map((f) => f.level)).toContain("pass");
    expect(parseDmarc("v=DMARC1; p=none").findings[0].level).toBe("warn");
    expect(parseDmarc("v=DMARC1").findings[0].level).toBe("error");
    expect(parseDmarc("v=DMARC1; p=reject; rua=https://x").findings.some((f) => /mailto/.test(f.message))).toBe(true);
  });
  it("parses DKIM and measures RSA key size", () => {
    for (const bits of [1024, 2048]) {
      const der = generateKeyPairSync("rsa", { modulusLength: bits }).publicKey.export({ type: "spki", format: "der" }).toString("base64");
      expect(rsaBitsFromSpki(der)).toBe(bits);
      const rec = parseDkim(`v=DKIM1; k=rsa; p=${der}`);
      expect(rec.keyBits).toBe(bits);
      expect(rec.findings[0].level).toBe(bits === 2048 ? "pass" : "warn");
    }
    expect(parseDkim("v=DKIM1; p=").findings[0].message).toMatch(/revoked/);
  });
});

describe("csp", () => {
  it("builds, parses and audits", () => {
    const p = { "default-src": ["'self'"], "script-src": ["'self'", "'unsafe-inline'"], upgradeInsecureRequests: true };
    const s = buildCsp(p);
    expect(s).toBe("default-src 'self'; script-src 'self' 'unsafe-inline'; upgrade-insecure-requests");
    expect(parseCsp(s)).toEqual(p);
    const f = auditCsp(p).map((x) => x.message).join("\n");
    expect(f).toMatch(/unsafe-inline/);
    expect(f).toMatch(/object-src/);
    expect(buildCsp({ "script-src": ["'self';evil", "x\ny"] })).toBe("script-src 'self'evil xy");
  });
  it("validates sources", () => {
    expect(validateSource("https://cdn.example.com")).toBeNull();
    expect(validateSource("*.example.com")).toBeNull();
    expect(validateSource("'sha256-abc='")).toBeNull();
    expect(validateSource("self")).toMatch(/quoted/);
    expect(validateSource("ht!tp")).not.toBeNull();
  });
});

describe("client validation", () => {
  it("normalises domains and URLs", () => {
    expect(normalizeDomain("https://Example.COM/path")).toEqual({ ok: true, value: "example.com" });
    expect(normalizeDomain("10.0.0.1").ok).toBe(false);
    expect(normalizeDomain("localhost").ok).toBe(false);
    expect(normalizeHttpUrl("example.com").ok && normalizeHttpUrl("example.com")).toEqual({ ok: true, value: "https://example.com/" });
    expect(normalizeHttpUrl("ftp://x.com").ok).toBe(false);
    expect(normalizeHttpUrl("https://u:p@x.com").ok).toBe(false);
    expect(normalizeHttpUrl("https://x.com:8080").ok).toBe(false);
  });
});
