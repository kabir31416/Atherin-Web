// Server tests: run with `npm test`. Uses local fixture servers + an injected resolver.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import http from "node:http";
import https from "node:https";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { GuardError, isPublicAddress, resolvePublic, validateHostname, validateUrl } from "./guard.mjs";
import { redactSetCookie, safeFetch } from "./net.mjs";
import { createLimiter } from "./ratelimit.mjs";
import * as h from "./handlers.mjs";
import { createServer } from "./server.mjs";
import { loadConfig } from "./config.mjs";

/** Fake resolver: name → addresses */
const resolverFor = (map) => ({
  resolve4: async (n) => {
    const v = (map[n] ?? []).filter((a) => !a.includes(":"));
    if (!map[n]) throw Object.assign(new Error("nx"), { code: "ENOTFOUND" });
    if (!v.length) throw Object.assign(new Error("nodata"), { code: "ENODATA" });
    return v;
  },
  resolve6: async (n) => {
    const v = (map[n] ?? []).filter((a) => a.includes(":"));
    if (!map[n]) throw Object.assign(new Error("nx"), { code: "ENOTFOUND" });
    if (!v.length) throw Object.assign(new Error("nodata"), { code: "ENODATA" });
    return v;
  },
});

describe("guard: hostnames & URLs", () => {
  it("accepts valid names and normalises", () => {
    expect(validateHostname("Example.COM.")).toBe("example.com");
    expect(validateHostname("https://sub.example.co.uk/path")).toBe("sub.example.co.uk");
    expect(validateHostname("münchen.de")).toBe("xn--mnchen-3ya.de");
    expect(validateHostname("_dmarc.example.com")).toBe("_dmarc.example.com");
  });
  it("rejects IPs, internal names and junk", () => {
    for (const bad of ["127.0.0.1", "[::1]", "::1", "localhost", "foo.localhost", "printer.local", "db.internal", "x.home.arpa", "intranet", "a..b.com", "-a.com", "a.c0m1", "", "x".repeat(300), "metadata.google.internal"]) {
      expect(() => validateHostname(bad), bad).toThrow(GuardError);
    }
    expect(() => validateHostname(42)).toThrow();
  });
  it("validates URLs", () => {
    expect(validateUrl("example.com/a?b=1#frag").href).toBe("https://example.com/a?b=1");
    for (const bad of ["ftp://example.com", "file:///etc/passwd", "gopher://x.com", "https://user:pw@example.com", "https://example.com:8080/", "http://127.0.0.1/", "http://[::1]/", "http://0x7f000001/", "http://2130706433/", "javascript:alert(1)"]) {
      expect(() => validateUrl(bad), bad).toThrow(GuardError);
    }
  });
});

describe("guard: address classification", () => {
  it("blocks private / reserved IPv4", () => {
    for (const ip of ["0.0.0.0", "10.1.2.3", "100.64.0.1", "127.0.0.1", "169.254.169.254", "172.16.0.1", "172.31.255.255", "192.0.0.8", "192.0.2.1", "192.168.1.1", "198.18.0.1", "198.51.100.2", "203.0.113.9", "224.0.0.1", "240.0.0.1", "255.255.255.255"]) expect(isPublicAddress(ip), ip).toBe(false);
    for (const ip of ["1.1.1.1", "8.8.8.8", "172.32.0.1", "100.128.0.1", "93.184.216.34"]) expect(isPublicAddress(ip), ip).toBe(true);
  });
  it("blocks private / reserved IPv6 incl. mapped & NAT64", () => {
    for (const ip of ["::", "::1", "::ffff:127.0.0.1", "::ffff:10.0.0.1", "::ffff:7f00:1", "64:ff9b::a00:1", "fc00::1", "fd12:3456::1", "fe80::1", "fec0::1", "ff02::1", "2001:db8::1", "2002:7f00:1::", "2001::1", "100::1", "::127.0.0.1"]) expect(isPublicAddress(ip), ip).toBe(false);
    for (const ip of ["2606:4700:4700::1111", "2001:4860:4860::8888", "::ffff:8.8.8.8"]) expect(isPublicAddress(ip), ip).toBe(true);
    expect(isPublicAddress("not-an-ip")).toBe(false);
  });
  it("refuses names resolving to any private address", async () => {
    const r = resolverFor({ "ok.example.com": ["93.184.216.34"], "mixed.example.com": ["93.184.216.34", "10.0.0.5"], "v6.example.com": ["fd00::1"], "meta.example.com": ["169.254.169.254"] });
    await expect(resolvePublic("ok.example.com", r)).resolves.toMatchObject({ address: "93.184.216.34", family: 4 });
    for (const n of ["mixed.example.com", "v6.example.com", "meta.example.com"]) await expect(resolvePublic(n, r)).rejects.toMatchObject({ status: 403 });
    await expect(resolvePublic("missing.example.com", r)).rejects.toMatchObject({ status: 422 });
  });
});

/* ---------------- HTTP fixtures ---------------- */

let fixture;
let port;
const big = "x".repeat(3 * 1024 * 1024);

beforeAll(async () => {
  fixture = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    switch (u.pathname) {
      case "/ok":
        res.writeHead(200, { "content-type": "text/html", "strict-transport-security": "max-age=31536000", "set-cookie": ["session=SECRET123; HttpOnly; Secure", "pref=dark"] });
        return res.end("<html><head><title>T</title></head><body>secret body</body></html>");
      case "/r1":
        res.writeHead(301, { location: "/r2" });
        return res.end();
      case "/r2":
        res.writeHead(302, { location: "http://fixture.example.com/ok" });
        return res.end();
      case "/loop":
        res.writeHead(302, { location: "/loop" });
        return res.end();
      case "/to-private":
        res.writeHead(302, { location: "http://10.0.0.1/admin" });
        return res.end();
      case "/to-port":
        res.writeHead(302, { location: "http://fixture.example.com:6379/" });
        return res.end();
      case "/to-file":
        res.writeHead(302, { location: "file:///etc/passwd" });
        return res.end();
      case "/big":
        res.writeHead(200, { "content-type": "text/plain" });
        return res.end(big);
      case "/gzip-bomb": {
        res.writeHead(200, { "content-type": "text/plain", "content-encoding": "gzip" });
        return res.end(zlib.gzipSync(Buffer.alloc(50 * 1024 * 1024)));
      }
      case "/hang":
        return; // never respond
      case "/robots.txt":
        res.writeHead(200, { "content-type": "text/plain" });
        return res.end("User-agent: *\nDisallow: /private\n");
      case "/sitemap.xml.gz":
        res.writeHead(200, { "content-type": "application/gzip" });
        return res.end(zlib.gzipSync('<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://x.com/</loc></url></urlset>'));
      default:
        res.writeHead(404, { "content-type": "text/plain" });
        return res.end("nope");
    }
  });
  await new Promise((r) => fixture.listen(0, "127.0.0.1", r));
  port = fixture.address().port;
});
afterAll(() => fixture?.close());

const resolver = resolverFor({ "fixture.example.com": ["127.0.0.1"], "public.example.com": ["93.184.216.34"] });
const opts = () => ({ resolver, userAgent: "test", allowPrivate: true, testPort: port });

describe("resolver health canary", () => {
  it("reports DNS unavailable instead of a false NXDOMAIN", async () => {
    const nx = () => Promise.reject(Object.assign(new Error(), { code: "ENOTFOUND" }));
    const broken = { resolve4: nx, resolve6: nx, resolveNs: nx, resolveCname: nx, resolveMx: nx, resolveTxt: nx, resolveSoa: nx, resolveCaa: nx };
    await expect(resolvePublic("example.com", broken)).rejects.toMatchObject({ status: 503 });
    await expect(h.dns({ name: "example.com" }, { resolver: broken, userAgent: "t", clientIp: "x" })).rejects.toMatchObject({ status: 503 });
    const healthy = { ...broken, resolveNs: async (n) => (n === "iana.org" ? ["a.iana-servers.net"] : nx()) };
    const out = await h.dns({ name: "no-such-name.example.com" }, { resolver: healthy, userAgent: "t", clientIp: "x" });
    expect(out.nxdomain).toBe(true);
    await expect(resolvePublic("no-such-name.example.com", healthy)).rejects.toMatchObject({ status: 422 });
  });
});

describe("safeFetch", () => {
  it("fetches with pinned address and follows validated redirects", async () => {
    const r = await safeFetch("http://fixture.example.com/r1", { ...opts(), readBody: true });
    expect(r.chain.map((x) => x.status)).toEqual([301, 302, 200]);
    expect(r.chain.every((x) => x.address === "127.0.0.1")).toBe(true);
    expect(r.body.toString()).toContain("<title>T</title>");
  });
  it("refuses private targets without the test hook", async () => {
    await expect(safeFetch("http://fixture.example.com/ok", { resolver, userAgent: "t" })).rejects.toMatchObject({ status: 403 });
  });
  it("stops at loops and refuses unsafe redirect targets", async () => {
    expect((await safeFetch("http://fixture.example.com/loop", opts())).stopped).toMatch(/loop/i);
    for (const p of ["/to-private", "/to-port", "/to-file"]) {
      const r = await safeFetch(`http://fixture.example.com${p}`, opts());
      expect(r.stopped, p).toMatch(/Redirect target refused/);
      expect(r.chain).toHaveLength(1);
    }
  });
  it("caps response size (incl. decompression bombs)", async () => {
    const r = await safeFetch("http://fixture.example.com/big", { ...opts(), readBody: true, maxBytes: 1024 });
    expect(r.truncated).toBe(true);
    expect(r.body.length).toBe(1024);
    const b = await safeFetch("http://fixture.example.com/gzip-bomb", { ...opts(), readBody: true, maxBytes: 64 * 1024 });
    expect(b.truncated).toBe(true);
    expect(b.body.length).toBe(64 * 1024);
  });
  it("times out", async () => {
    const t = Date.now();
    await expect(safeFetch("http://fixture.example.com/hang", { ...opts(), hopTimeoutMs: 300 })).rejects.toMatchObject({ status: 504 });
    expect(Date.now() - t).toBeLessThan(3000);
  });
  it("redacts cookie values", () => {
    expect(redactSetCookie(["session=SECRET; HttpOnly; Secure"])).toEqual(["session=<redacted>; HttpOnly; Secure"]);
  });
});

describe("handlers", () => {
  const ctx = () => ({ resolver, userAgent: "test", clientIp: "203.0.113.5", allowPrivate: true, testPort: port });
  it("headers: redacts cookies, never returns body", async () => {
    const r = await h.headers({ url: "http://fixture.example.com/ok" }, ctx());
    expect(JSON.stringify(r)).not.toContain("SECRET123");
    expect(JSON.stringify(r)).not.toContain("secret body");
    expect(r.final.headers["set-cookie"][0]).toBe("session=<redacted>; HttpOnly; Secure");
  });
  it("page: returns only the <head>", async () => {
    const r = await h.page({ url: "http://fixture.example.com/ok" }, ctx());
    expect(r.head).toContain("<title>T</title>");
    expect(r.head).not.toContain("secret body");
    expect(r.headFound).toBe(true);
  });
  it("robots: fixed path at origin", async () => {
    const r = await h.robots({ url: "http://fixture.example.com/some/deep/page?x=1" }, ctx());
    expect(r.requested).toBe("http://fixture.example.com/robots.txt");
    expect(r.body).toContain("Disallow: /private");
  });
  it("sitemap: gunzips", async () => {
    const r = await h.sitemap({ url: "http://fixture.example.com/sitemap.xml.gz" }, ctx());
    expect(r.body).toContain("<urlset");
  });
  it("redirects: reports the chain", async () => {
    const r = await h.redirects({ url: "http://fixture.example.com/r1" }, ctx());
    expect(r.chain.map((x) => x.status)).toEqual([301, 302, 200]);
  });
  it("ssl: validates ports", async () => {
    await expect(h.ssl({ host: "public.example.com", port: 22 }, ctx())).rejects.toMatchObject({ status: 403 });
    await expect(h.ssl({ host: "127.0.0.1" }, ctx())).rejects.toThrow(/not an IP/);
  });
  it("dns: queries the resolver, maps NXDOMAIN", async () => {
    const r = {
      resolve4: async () => [{ address: "93.184.216.34", ttl: 60 }],
      resolve6: async () => {
        throw Object.assign(new Error(), { code: "ENODATA" });
      },
      resolveCname: async () => {
        throw Object.assign(new Error(), { code: "ENODATA" });
      },
      resolveMx: async () => [{ exchange: "b.mx", priority: 20 }, { exchange: "a.mx", priority: 10 }],
      resolveTxt: async () => [["v=spf1 ", "-all"]],
      resolveNs: async () => ["ns1.example.com"],
      resolveSoa: async () => ({ nsname: "ns1" }),
      resolveCaa: async () => [{ critical: 0, issue: "letsencrypt.org" }],
    };
    const out = await h.dns({ name: "example.com" }, { ...ctx(), resolver: r });
    expect(out.results.MX.records[0].exchange).toBe("a.mx");
    expect(out.results.TXT.records).toEqual(["v=spf1 -all"]);
    expect(out.results.AAAA.records).toEqual([]);
    await expect(h.dns({ name: "10.0.0.1" }, ctx())).rejects.toThrow(GuardError);
  });
  it("email-auth: walks SPF includes and counts lookups", async () => {
    const txt = {
      "example.com": [["v=spf1 include:_spf.a.com include:_spf.b.com mx -all"]],
      "_spf.a.com": [["v=spf1 include:_spf.c.com ip4:1.2.3.4 ~all"]],
      "_spf.b.com": [["v=spf1 a -all"]],
      "_spf.c.com": [["v=spf1 ip6:2001:db8::/32 -all"]],
      "_dmarc.example.com": [["v=DMARC1; p=reject"]],
      "sel._domainkey.example.com": [["v=DKIM1; k=rsa; p=MIIB"]],
    };
    const r = {
      resolveTxt: async (n) => {
        if (txt[n]) return txt[n];
        throw Object.assign(new Error(), { code: "ENOTFOUND" });
      },
      resolveMx: async () => [{ exchange: "mx.example.com", priority: 10 }],
    };
    const out = await h.emailAuth({ domain: "example.com", selectors: ["sel"] }, { ...ctx(), resolver: r });
    expect(out.spfLookups).toBe(5); // include×3 + mx + a
    expect(out.spf.children.map((c) => c.domain)).toEqual(["_spf.a.com", "_spf.b.com"]);
    expect(out.spf.children[0].children[0].domain).toBe("_spf.c.com");
    expect(out.dmarc.records).toEqual(["v=DMARC1; p=reject"]);
    expect(out.dkim[0].records).toHaveLength(1);
    await expect(h.emailAuth({ domain: "example.com", selectors: ["bad selector!"] }, { ...ctx(), resolver: r })).rejects.toThrow(/selector/);
  });
  it("ip: echoes client address", async () => {
    expect(await h.ip({}, { ...ctx(), clientIp: "::ffff:203.0.113.5" })).toEqual({ ip: "203.0.113.5", version: 4 });
  });
});

/* ---------------- TLS fixture (needs openssl) ---------------- */

let hasOpenssl = true;
try {
  execFileSync("openssl", ["version"], { stdio: "ignore" });
} catch {
  hasOpenssl = false;
}

describe.skipIf(!hasOpenssl)("ssl handler against a local TLS server", () => {
  let tlsServer;
  let tlsPort;
  beforeAll(async () => {
    const dir = mkdtempSync(join(tmpdir(), "lab-tls-"));
    execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", join(dir, "k.pem"), "-out", join(dir, "c.pem"), "-days", "30", "-subj", "/CN=fixture.example.com", "-addext", "subjectAltName=DNS:fixture.example.com"], { stdio: "ignore" });
    tlsServer = https.createServer({ key: readFileSync(join(dir, "k.pem")), cert: readFileSync(join(dir, "c.pem")) }, (_q, s) => s.end("ok"));
    await new Promise((r) => tlsServer.listen(0, "127.0.0.1", r));
    tlsPort = tlsServer.address().port;
  });
  afterAll(() => tlsServer?.close());
  it("inspects a self-signed certificate", async () => {
    const r = await h.ssl({ host: "fixture.example.com" }, { resolver, userAgent: "t", clientIp: "x", allowPrivate: true, testPort: tlsPort });
    expect(r.authorized).toBe(false);
    expect(r.authorizationError).toMatch(/SELF_SIGNED/);
    expect(r.hostnameMatch).toBe(true);
    expect(r.daysRemaining).toBeGreaterThanOrEqual(29);
    expect(r.chain[0].subject.CN).toBe("fixture.example.com");
    expect(r.chain[0].keyType).toBe("RSA");
    expect(r.protocol).toMatch(/TLS/);
  });
});

/* ---------------- HTTP server ---------------- */

describe("API server", () => {
  let server;
  let base;
  const logs = [];
  beforeAll(async () => {
    const config = { ...loadConfig({}), rateLimitPerMinute: 5, allowedOrigins: ["https://atherin.cc"] };
    server = createServer(config, { resolver: resolverFor({ "internal.example.com": ["10.0.0.7"] }), log: (e) => logs.push(e) });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    base = `http://127.0.0.1:${server.address().port}/api/lab`;
  });
  afterAll(() => server?.close());
  const post = (path, body, headers = {}) => fetch(`${base}/${path}`, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });

  it("enforces method, content-type, body size, JSON and unknown routes", async () => {
    expect((await fetch(`${base}/dns`)).status).toBe(405);
    expect((await fetch(`${base}/nope`, { method: "POST" })).status).toBe(404);
    expect((await post("dns", "{}", { "content-type": "text/plain" })).status).toBe(415);
    expect((await post("dns", "{bad")).status).toBe(400);
    expect((await post("dns", JSON.stringify({ name: "a".repeat(5000) }))).status).toBe(413);
    const health = await fetch(`${base}/health`);
    expect(health.status).toBe(200);
    expect(health.headers.get("x-content-type-options")).toBe("nosniff");
    expect(health.headers.get("cache-control")).toBe("no-store");
  });
  it("blocks SSRF via the HTTP API (no test hooks reachable)", async () => {
    const r = await post("headers", { url: "http://internal.example.com/", allowPrivate: true, testPort: 1 });
    expect(r.status).toBe(403);
    expect((await r.json()).error).toMatch(/private/);
  });
  it("applies CORS allow-list", async () => {
    const pre = await fetch(`${base}/dns`, { method: "OPTIONS", headers: { origin: "https://atherin.cc" } });
    expect(pre.status).toBe(204);
    expect(pre.headers.get("access-control-allow-origin")).toBe("https://atherin.cc");
    expect((await fetch(`${base}/dns`, { method: "OPTIONS", headers: { origin: "https://evil.example" } })).status).toBe(403);
    expect((await post("ip", {}, { origin: "https://evil.example" })).status).toBe(403);
  });
  it("rate-limits per client", async () => {
    const statuses = [];
    for (let i = 0; i < 8; i++) statuses.push((await post("ip", {})).status);
    expect(statuses).toContain(429);
  });
  it("never logs inputs", () => {
    const text = JSON.stringify(logs);
    expect(text).not.toContain("internal.example.com");
    expect(text).not.toContain("aaaa");
    expect(logs.every((e) => Object.keys(e).every((k) => ["t", "endpoint", "status", "ms", "level", "kind"].includes(k)))).toBe(true);
  });
});

describe("rate limiter", () => {
  it("caps concurrency per client and globally", () => {
    const l = createLimiter({ perMinute: 100, maxConcurrentPerClient: 2, maxConcurrentGlobal: 3 });
    const a = l.acquire("a");
    const b = l.acquire("a");
    expect(l.acquire("a").ok).toBe(false);
    const c = l.acquire("b");
    expect(l.acquire("c").ok).toBe(false);
    a.release();
    a.release(); // idempotent
    expect(l.acquire("c").ok).toBe(true);
    b.release();
    c.release();
    l.stop();
  });
});
