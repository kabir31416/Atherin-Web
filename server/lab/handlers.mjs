// @ts-check
/** Endpoint implementations. Each returns plain JSON-serialisable data. */
import net from "node:net";
import tls from "node:tls";
import zlib from "node:zlib";
import { DNS_UNAVAILABLE, GuardError, resolverHealthy, resolvePublic, TLS_PORTS, validateHostname, validateUrl } from "./guard.mjs";
import { publicHeaders, safeFetch } from "./net.mjs";

/**
 * @typedef {{ resolver: import("node:dns").promises.Resolver | any, userAgent: string, clientIp: string, allowPrivate?: boolean, testPort?: number }} Ctx
 * allowPrivate / testPort exist only for direct calls from the test-suite; the HTTP server never sets them.
 */

const str = (v, name) => {
  if (typeof v !== "string") throw new GuardError(`"${name}" is required.`);
  return v;
};

const NO_DATA = new Set(["ENODATA", "ENOTFOUND", "NOTFOUND", "NODATA", "ENOTIMP"]);
/** Run a DNS query; "no records" → [] ; NXDOMAIN flagged. */
const q = async (fn) => {
  try {
    return { records: await fn() };
  } catch (e) {
    const code = /** @type {any} */ (e)?.code;
    if (NO_DATA.has(code)) return { records: [], nxdomain: code === "ENOTFOUND" };
    if (code === "ETIMEOUT" || code === "ECONNREFUSED") throw new GuardError("The DNS resolver didn't respond. Try again.", 504);
    if (code === "ESERVFAIL") return { records: [], error: "SERVFAIL (the domain's DNS is misconfigured or DNSSEC validation failed)." };
    if (code === "EREFUSED") return { records: [], error: "Query refused by the resolver." };
    throw new GuardError(`DNS query failed (${code || "error"}).`, 502);
  }
};

const joinTxt = (/** @type {string[][]} */ rows) => rows.map((chunks) => chunks.join(""));

/* ---------------- DNS ---------------- */

const DNS_TYPES = ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "CAA"];

export const dns = async (body, /** @type {Ctx} */ ctx) => {
  const name = validateHostname(str(body.name, "name"));
  const requested = Array.isArray(body.types) ? body.types.filter((t) => DNS_TYPES.includes(t)) : DNS_TYPES;
  if (!requested.length) throw new GuardError("Choose at least one record type.");
  const r = ctx.resolver;
  const run = {
    A: () => r.resolve4(name, { ttl: true }),
    AAAA: () => r.resolve6(name, { ttl: true }),
    CNAME: () => r.resolveCname(name),
    MX: async () => (await r.resolveMx(name)).sort((a, b) => a.priority - b.priority),
    TXT: async () => joinTxt(await r.resolveTxt(name)),
    NS: () => r.resolveNs(name),
    SOA: async () => [await r.resolveSoa(name)],
    CAA: () => r.resolveCaa(name),
  };
  const entries = await Promise.all(requested.map(async (t) => [t, await q(run[t])]));
  const results = Object.fromEntries(entries);
  const nxdomain = entries.every(([, v]) => v.nxdomain);
  if (nxdomain && !(await resolverHealthy(r))) throw new GuardError(DNS_UNAVAILABLE, 503);
  return { name, nxdomain, results };
};

/* ---------------- Email authentication ---------------- */

const SELECTOR_RE = /^[a-z0-9_-]{1,63}(?:\.[a-z0-9_-]{1,63}){0,3}$/i;
const COMMON_SELECTORS = ["default", "google", "selector1", "selector2", "k1", "s1", "s2", "dkim", "mail"];

export const emailAuth = async (body, /** @type {Ctx} */ ctx) => {
  const domain = validateHostname(str(body.domain, "domain"));
  let selectors = Array.isArray(body.selectors) ? body.selectors.map((s) => String(s).trim().toLowerCase()).filter(Boolean) : [];
  if (selectors.length > 5) throw new GuardError("Check at most 5 DKIM selectors at a time.");
  for (const s of selectors) if (!SELECTOR_RE.test(s)) throw new GuardError(`Invalid DKIM selector "${s}".`);
  const probed = selectors.length === 0;
  if (probed) selectors = COMMON_SELECTORS;
  const r = ctx.resolver;
  const txt = (n) => q(async () => joinTxt(await r.resolveTxt(n)));

  // SPF include tree (expands include / redirect; counts DNS-querying terms; RFC 7208 limit 10)
  let lookups = 0;
  let queries = 0;
  const walk = async (d, depth) => {
    const node = { domain: d, records: /** @type {string[]} */ ([]), children: /** @type {any[]} */ ([]), error: /** @type {string|undefined} */ (undefined) };
    if (++queries > 25) {
      node.error = "Not expanded (query budget reached).";
      return node;
    }
    const res = await txt(d);
    node.records = res.records.filter((t) => /^v=spf1(\s|$)/i.test(t.trim()));
    if (res.nxdomain) node.error = "Domain does not exist.";
    else if (res.error) node.error = res.error;
    if (node.records.length !== 1 || depth >= 10) return node;
    for (const term of node.records[0].trim().split(/\s+/).slice(1)) {
      const m = /^[+\-~?]?(include:|redirect=)(.+)$/i.exec(term);
      if (/^[+\-~?]?(include|a|mx|ptr|exists)\b/i.test(term) || /^redirect=/i.test(term)) lookups++;
      if (!m) continue;
      const target = m[2].toLowerCase().replace(/\.$/, "");
      if (target.includes("%")) {
        node.children.push({ domain: target, records: [], children: [], error: "Uses SPF macros; not expanded." });
        continue;
      }
      let valid;
      try {
        valid = validateHostname(target);
      } catch {
        node.children.push({ domain: target, records: [], children: [], error: "Invalid domain." });
        continue;
      }
      node.children.push(await walk(valid, depth + 1));
    }
    return node;
  };

  const [spf, dmarc, mx, ...dkim] = await Promise.all([
    walk(domain, 0),
    txt(`_dmarc.${domain}`),
    q(() => r.resolveMx(domain)),
    ...selectors.map((s) => txt(`${s}._domainkey.${domain}`)),
  ]);
  if (spf.error === "Domain does not exist." && !(await resolverHealthy(r))) throw new GuardError(DNS_UNAVAILABLE, 503);
  return {
    domain,
    spf,
    spfLookups: lookups,
    dmarc: { records: dmarc.records.filter((t) => /^v=DMARC1/i.test(t.trim())), all: dmarc.records },
    mx: mx.records.sort((a, b) => a.priority - b.priority),
    dkim: selectors
      .map((s, i) => ({ selector: s, records: dkim[i].records.filter((t) => /(^|;)\s*(v=DKIM1|k=|p=)/i.test(t)) }))
      .filter((d) => !probed || d.records.length),
    dkimProbed: probed,
  };
};

/* ---------------- TLS certificate ---------------- */

const certSummary = (c) => ({
  subject: c.subject ? Object.fromEntries(Object.entries(c.subject)) : {},
  issuer: c.issuer ? Object.fromEntries(Object.entries(c.issuer)) : {},
  subjectAltName: c.subjectaltname ? String(c.subjectaltname).split(", ").slice(0, 200) : [],
  validFrom: new Date(c.valid_from).toISOString(),
  validTo: new Date(c.valid_to).toISOString(),
  serialNumber: c.serialNumber,
  fingerprint256: c.fingerprint256,
  bits: c.bits,
  keyType: c.asn1Curve || c.nistCurve ? `EC ${c.nistCurve || c.asn1Curve}` : c.bits ? "RSA" : c.pubkey ? "Unknown" : undefined,
  ca: !!c.ca,
});

export const ssl = async (body, /** @type {Ctx} */ ctx) => {
  const host = validateHostname(str(body.host, "host"));
  const port = body.port === undefined || body.port === "" ? 443 : Number(body.port);
  if (!TLS_PORTS.has(port)) throw new GuardError(`Port must be one of ${[...TLS_PORTS].join(", ")}.`, 403);
  const pin = await resolvePublic(host, ctx.resolver, { allowPrivate: ctx.allowPrivate });
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const socket = tls.connect({
      host: pin.address,
      port: ctx.allowPrivate && ctx.testPort ? ctx.testPort : port,
      servername: host,
      rejectUnauthorized: false, // inspect invalid certificates too; validity is reported below
      ALPNProtocols: ["h2", "http/1.1"],
      timeout: 8000,
    });
    const fail = (e) => {
      socket.destroy();
      const code = e?.code;
      reject(e instanceof GuardError ? e : new GuardError(code === "ECONNREFUSED" ? `Connection to port ${port} refused.` : code === "ETIMEDOUT" ? "Timed out connecting." : `TLS handshake failed (${code || e?.message || "error"}).`, code === "ETIMEDOUT" ? 504 : 502));
    };
    socket.setTimeout(8000, () => fail(Object.assign(new Error("timeout"), { code: "ETIMEDOUT" })));
    socket.once("error", fail);
    socket.once("secureConnect", () => {
      const peer = socket.getPeerCertificate(true);
      if (!peer || !Object.keys(peer).length) return fail(new GuardError("The server presented no certificate.", 502));
      const chain = [];
      const seen = new Set();
      let c = peer;
      while (c && Object.keys(c).length && !seen.has(c.fingerprint256) && chain.length < 10) {
        seen.add(c.fingerprint256);
        chain.push(certSummary(c));
        c = c.issuerCertificate;
      }
      const identityError = tls.checkServerIdentity(host, peer);
      const now = Date.now();
      const validTo = new Date(peer.valid_to).getTime();
      resolve({
        host,
        port,
        address: pin.address,
        ms: Date.now() - started,
        authorized: socket.authorized,
        authorizationError: socket.authorizationError ? String(socket.authorizationError) : null,
        hostnameMatch: !identityError,
        hostnameError: identityError ? identityError.message : null,
        protocol: socket.getProtocol(),
        cipher: socket.getCipher(),
        alpn: socket.alpnProtocol || null,
        daysRemaining: Math.floor((validTo - now) / 86400000),
        expired: validTo < now,
        notYetValid: new Date(peer.valid_from).getTime() > now,
        chain,
      });
      socket.end();
    });
  });
};

/* ---------------- HTTP: headers / redirects / robots / sitemap / page ---------------- */

const hopView = (h) => ({ url: h.url, status: h.status, statusText: h.statusText, location: h.location, ms: h.ms, address: h.address, server: h.headers.server, hsts: h.headers["strict-transport-security"] });

export const headers = async (body, /** @type {Ctx} */ ctx) => {
  const r = await safeFetch(str(body.url, "url"), { resolver: ctx.resolver, userAgent: ctx.userAgent, allowPrivate: ctx.allowPrivate, testPort: ctx.testPort, readBody: false });
  return {
    chain: r.chain.map(hopView),
    stopped: r.stopped,
    final: { url: r.final.url, status: r.final.status, headers: publicHeaders(r.final.headers), https: r.final.url.startsWith("https:") },
  };
};

export const redirects = async (body, /** @type {Ctx} */ ctx) => {
  const r = await safeFetch(str(body.url, "url"), { resolver: ctx.resolver, userAgent: ctx.userAgent, allowPrivate: ctx.allowPrivate, testPort: ctx.testPort, readBody: false, maxRedirects: 10 });
  return { chain: r.chain.map(hopView), stopped: r.stopped };
};

const decodeText = (buf, contentType) => {
  const cs = /charset=([\w-]+)/i.exec(contentType || "")?.[1]?.toLowerCase();
  try {
    return new TextDecoder(cs && cs !== "utf8" ? cs : "utf-8").decode(buf);
  } catch {
    return new TextDecoder("utf-8").decode(buf);
  }
};

export const robots = async (body, /** @type {Ctx} */ ctx) => {
  const base = validateUrl(str(body.url, "url"));
  const target = `${base.origin}/robots.txt`;
  const r = await safeFetch(target, { resolver: ctx.resolver, userAgent: ctx.userAgent, allowPrivate: ctx.allowPrivate, testPort: ctx.testPort, readBody: true, maxBytes: 512 * 1024, accept: "text/plain,*/*;q=0.5" });
  const ct = String(r.final.headers["content-type"] || "");
  return {
    url: r.final.url,
    requested: target,
    status: r.final.status,
    contentType: ct,
    chain: r.chain.map(hopView),
    stopped: r.stopped,
    truncated: r.truncated,
    // Only return the body for successful plain-text responses (RFC 9309: 4xx = allow all; 5xx = disallow all)
    body: r.body && r.final.status >= 200 && r.final.status < 300 ? decodeText(r.body, ct) : null,
  };
};

export const sitemap = async (body, /** @type {Ctx} */ ctx) => {
  const r = await safeFetch(str(body.url, "url"), { resolver: ctx.resolver, userAgent: ctx.userAgent, allowPrivate: ctx.allowPrivate, testPort: ctx.testPort, readBody: true, maxBytes: 5 * 1024 * 1024, accept: "application/xml,text/xml,text/plain;q=0.8,*/*;q=0.5" });
  if (r.final.status < 200 || r.final.status >= 300) return { url: r.final.url, status: r.final.status, chain: r.chain.map(hopView), stopped: r.stopped, body: null };
  let buf = r.body ?? Buffer.alloc(0);
  if (buf[0] === 0x1f && buf[1] === 0x8b) {
    try {
      buf = zlib.gunzipSync(buf, { maxOutputLength: 20 * 1024 * 1024 });
    } catch {
      throw new GuardError("The gzip sitemap couldn't be decompressed (or exceeds 20 MB).", 422);
    }
  }
  const ct = String(r.final.headers["content-type"] || "");
  const text = decodeText(buf, ct);
  if (/^\s*<!doctype html|^\s*<html/i.test(text)) throw new GuardError("That URL returned an HTML page, not a sitemap.", 422);
  return { url: r.final.url, status: r.final.status, contentType: ct, chain: r.chain.map(hopView), stopped: r.stopped, truncated: r.truncated, body: text };
};

export const page = async (body, /** @type {Ctx} */ ctx) => {
  const r = await safeFetch(str(body.url, "url"), { resolver: ctx.resolver, userAgent: ctx.userAgent, allowPrivate: ctx.allowPrivate, testPort: ctx.testPort, readBody: true, maxBytes: 1536 * 1024, accept: "text/html,application/xhtml+xml" });
  const ct = String(r.final.headers["content-type"] || "");
  if (r.final.status >= 200 && r.final.status < 300 && ct && !/html/i.test(ct)) throw new GuardError(`Expected an HTML page but got ${ct.split(";")[0]}.`, 422);
  const html = r.body ? decodeText(r.body, ct) : "";
  // Only the document head is returned — page body content is discarded server-side
  const end = html.search(/<\/head\s*>/i);
  const head = end >= 0 ? html.slice(0, end + 7) : html.slice(0, 256 * 1024);
  const htmlTag = /<html[^>]*>/i.exec(head)?.[0] ?? "";
  return { url: r.final.url, status: r.final.status, chain: r.chain.map(hopView), stopped: r.stopped, head: head.length > 512 * 1024 ? head.slice(0, 512 * 1024) : head, htmlTag, headFound: end >= 0 };
};

/* ---------------- WHOIS (RDAP) ---------------- */

let bootstrap = /** @type {{ at: number, services: [string[], string[]][] } | null} */ (null);

const fetchJson = async (url, ctx, accept = "application/rdap+json, application/json") => {
  const r = await safeFetch(url, { resolver: ctx.resolver, userAgent: ctx.userAgent, allowPrivate: ctx.allowPrivate, testPort: ctx.testPort, readBody: true, maxBytes: 1024 * 1024, accept });
  if (!r.body) return { status: r.final.status, json: null };
  try {
    return { status: r.final.status, json: JSON.parse(r.body.toString("utf8")) };
  } catch {
    return { status: r.final.status, json: null };
  }
};

const rdapBase = async (tld, ctx) => {
  if (!bootstrap || Date.now() - bootstrap.at > 24 * 3600 * 1000) {
    const { json } = await fetchJson("https://data.iana.org/rdap/dns.json", ctx, "application/json");
    if (!json?.services) throw new GuardError("Couldn't load the IANA RDAP bootstrap registry.", 502);
    bootstrap = { at: Date.now(), services: json.services };
  }
  const svc = bootstrap.services.find(([tlds]) => tlds.includes(tld));
  return svc?.[1]?.find((u) => u.startsWith("https://")) ?? null;
};

const vcardName = (entity) => {
  const arr = entity?.vcardArray?.[1];
  if (!Array.isArray(arr)) return undefined;
  const fn = arr.find((x) => x[0] === "fn");
  return fn?.[3] || undefined;
};

export const whois = async (body, /** @type {Ctx} */ ctx) => {
  const input = validateHostname(str(body.domain, "domain"));
  const labels = input.split(".");
  const tld = labels[labels.length - 1];
  const base = await rdapBase(tld, ctx);
  if (!base) throw new GuardError(`.${tld} has no public RDAP service registered with IANA, so registration data isn't available here.`, 422);
  // Try the name as given, then parent names (handles subdomains) — at most 3 queries
  let found = null;
  let queried = input;
  for (let i = 0; i < Math.min(3, labels.length - 1); i++) {
    queried = labels.slice(i).join(".");
    const { status, json } = await fetchJson(`${base.replace(/\/?$/, "/")}domain/${encodeURIComponent(queried)}`, ctx);
    if (status === 200 && json) {
      found = json;
      break;
    }
    if (status !== 404) throw new GuardError(`The registry returned HTTP ${status}.`, 502);
  }
  if (!found) return { domain: input, registered: false, rdapServer: base };
  const ev = (name) => found.events?.find((e) => e.eventAction === name)?.eventDate;
  const registrar = found.entities?.find((e) => e.roles?.includes("registrar"));
  return {
    domain: input,
    queried,
    registered: true,
    rdapServer: base,
    ldhName: found.ldhName,
    unicodeName: found.unicodeName,
    handle: found.handle,
    status: found.status ?? [],
    registered_at: ev("registration"),
    expires_at: ev("expiration"),
    updated_at: ev("last changed"),
    registrar: registrar ? { name: vcardName(registrar), ianaId: registrar.publicIds?.find((p) => /iana/i.test(p.type))?.identifier } : null,
    nameservers: (found.nameservers ?? []).map((n) => String(n.ldhName || "").toLowerCase()).filter(Boolean),
    dnssec: found.secureDNS ? !!found.secureDNS.delegationSigned : null,
  };
};

/* ---------------- Public IP ---------------- */

export const ip = async (_body, /** @type {Ctx} */ ctx) => {
  const addr = ctx.clientIp.replace(/^::ffff:/, "");
  return { ip: addr, version: net.isIP(addr) || null };
};
