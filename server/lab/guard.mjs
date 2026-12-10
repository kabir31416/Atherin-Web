// @ts-check
/**
 * Input validation and SSRF protection.
 *  - Hostnames must be public DNS names (no IP literals, no internal suffixes).
 *  - Every address a name resolves to must be public unicast; otherwise the request is refused.
 *  - Callers connect to the validated address only (DNS pinning), so a second
 *    resolution can't swap in a private IP (DNS rebinding).
 */
import net from "node:net";
import { domainToASCII } from "node:url";

export class GuardError extends Error {
  /** @param {string} message @param {number} [status] */
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const BLOCKED_SUFFIXES = [".localhost", ".local", ".internal", ".intranet", ".lan", ".home", ".corp", ".home.arpa", ".onion", ".test", ".invalid", ".example", ".alt"];
const BLOCKED_NAMES = new Set(["localhost", "metadata", "metadata.google.internal"]);

/** Normalise and validate a hostname. Returns the ASCII (punycode) form. */
export const validateHostname = (input) => {
  if (typeof input !== "string") throw new GuardError("Hostname must be a string.");
  let h = input.trim().toLowerCase();
  if (!h) throw new GuardError("Enter a domain name.");
  if (h.length > 260) throw new GuardError("Hostname is too long.");
  // Allow users to paste a URL; take its host
  if (/^[a-z][a-z0-9+.-]*:\/\//.test(h)) {
    try {
      h = new URL(h).hostname;
    } catch {
      throw new GuardError("That doesn't look like a valid domain or URL.");
    }
  }
  h = h.replace(/\.$/, "");
  if (net.isIP(h.replace(/^\[|\]$/g, ""))) throw new GuardError("Enter a domain name, not an IP address.");
  const ascii = domainToASCII(h);
  if (!ascii) throw new GuardError("Invalid internationalised domain name.");
  if (ascii.length > 253) throw new GuardError("Hostname exceeds 253 characters.");
  const labels = ascii.split(".");
  if (labels.length < 2) throw new GuardError("Enter a fully-qualified domain name (e.g. example.com).");
  for (const l of labels) {
    if (!/^[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9])?$/.test(l)) throw new GuardError(`Invalid label "${l}" in hostname.`);
  }
  if (!/^(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(labels[labels.length - 1])) throw new GuardError("Hostname must end in a valid top-level domain.");
  if (BLOCKED_NAMES.has(ascii) || BLOCKED_SUFFIXES.some((s) => ascii.endsWith(s))) throw new GuardError("Internal and reserved names can't be checked.", 403);
  return ascii;
};

const ALLOWED_URL_PORTS = new Set(["", "80", "443"]);

/** Validate an http(s) URL. Only default ports; no credentials. */
export const validateUrl = (input) => {
  if (typeof input !== "string") throw new GuardError("URL must be a string.");
  let s = input.trim();
  if (!s) throw new GuardError("Enter a URL.");
  if (s.length > 2048) throw new GuardError("URL is too long (max 2048 characters).");
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = `https://${s}`;
  let u;
  try {
    u = new URL(s);
  } catch {
    throw new GuardError("That isn't a valid URL.");
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new GuardError("Only http:// and https:// URLs are supported.");
  if (u.username || u.password) throw new GuardError("URLs with embedded credentials aren't allowed.");
  if (!ALLOWED_URL_PORTS.has(u.port)) throw new GuardError("Only the default ports (80, 443) can be checked.", 403);
  u.hostname = validateHostname(u.hostname);
  u.hash = "";
  return u;
};

export const TLS_PORTS = new Set([443, 465, 636, 853, 993, 995, 8443]);

/* ---------------- IP classification ---------------- */

const v4ToInt = (ip) => ip.split(".").reduce((a, o) => (a << 8n) | BigInt(Number(o)), 0n);

const V4_BLOCKS = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.31.196.0", 24],
  ["192.52.193.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["192.175.48.0", 24],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
].map(([net, bits]) => ({ net: v4ToInt(/** @type {string} */ (net)), bits: /** @type {number} */ (bits) }));

const v6ToBigInt = (ip) => {
  let s = ip.toLowerCase().split("%")[0];
  const v4 = /(\d+\.\d+\.\d+\.\d+)$/.exec(s);
  if (v4) {
    const n = v4ToInt(v4[1]);
    s = s.slice(0, -v4[1].length) + `${(n >> 16n).toString(16)}:${(n & 0xffffn).toString(16)}`;
  }
  const [head, tail] = s.split("::");
  const h = head ? head.split(":") : [];
  const t = tail !== undefined && tail ? tail.split(":") : [];
  const fill = s.includes("::") ? Array(8 - h.length - t.length).fill("0") : [];
  return [...h, ...fill, ...t].reduce((a, g) => (a << 16n) | BigInt(parseInt(g || "0", 16)), 0n);
};

const V6_BLOCKS = [
  ["::", 128], // unspecified
  ["::1", 128], // loopback
  ["::ffff:0:0", 96], // IPv4-mapped (checked separately via embedded v4)
  ["64:ff9b::", 96], // NAT64 (could target internal v4)
  ["64:ff9b:1::", 48],
  ["100::", 64], // discard
  ["2001::", 23], // IETF protocol assignments (incl. Teredo 2001::/32)
  ["2001:db8::", 32], // documentation
  ["2002::", 16], // 6to4
  ["3fff::", 20], // documentation (RFC 9637)
  ["5f00::", 16], // SRv6 SIDs
  ["fc00::", 7], // unique local
  ["fe80::", 10], // link-local
  ["fec0::", 10], // site-local (deprecated)
  ["ff00::", 8], // multicast
].map(([net, bits]) => ({ net: v6ToBigInt(/** @type {string} */ (net)), bits: /** @type {number} */ (bits) }));

const inBlock = (n, total, { net, bits }) => n >> BigInt(total - bits) === net >> BigInt(total - bits);

/** True when the address is safe to connect to (public unicast). */
export const isPublicAddress = (ip) => {
  const v = net.isIP(ip);
  if (v === 4) {
    const n = v4ToInt(ip);
    return !V4_BLOCKS.some((b) => inBlock(n, 32, b));
  }
  if (v === 6) {
    const n = v6ToBigInt(ip);
    // IPv4-mapped / compatible: judge the embedded IPv4 address
    if (n >> 32n === 0xffffn) return isPublicAddress([24n, 16n, 8n, 0n].map((s) => ((n >> s) & 255n).toString()).join("."));
    if (n >> 32n === 0n) return false; // ::/96 incl. deprecated v4-compatible
    return !V6_BLOCKS.some((b) => inBlock(n, 128, b));
  }
  return false;
};

/**
 * Resolver health canary: distinguishes "this name doesn't exist" from "the resolver
 * can't reach the internet" (which also surfaces as NXDOMAIN in some environments).
 * Cached for 60 s per resolver.
 */
const canaryCache = new WeakMap();
export const resolverHealthy = async (resolver) => {
  const hit = canaryCache.get(resolver);
  if (hit && Date.now() - hit.at < 60_000) return hit.ok;
  let ok;
  try {
    ok = (await resolver.resolveNs("iana.org")).length > 0;
  } catch {
    ok = false;
  }
  canaryCache.set(resolver, { at: Date.now(), ok });
  return ok;
};

export const DNS_UNAVAILABLE = "DNS resolution is unavailable on the Lab API server right now, so this check can't run.";

/**
 * Resolve a hostname via the given resolver and require every A/AAAA address to be public.
 * @param {string} hostname validated ASCII hostname
 * @param {{ resolve4: (h: string) => Promise<string[]>, resolve6: (h: string) => Promise<string[]> }} resolver
 * @param {{ allowPrivate?: boolean }} [opts] allowPrivate is for tests only and is never reachable from HTTP input
 * @returns {Promise<{ address: string, family: 4 | 6, all: string[] }>}
 */
export const resolvePublic = async (hostname, resolver, opts = {}) => {
  const settle = (p) => p.then((r) => r, (e) => (["ENODATA", "ENOTFOUND", "ENOTIMP", "NOTFOUND", "NODATA"].includes(e?.code) ? [] : Promise.reject(e)));
  let v4, v6;
  try {
    [v4, v6] = await Promise.all([settle(resolver.resolve4(hostname)), settle(resolver.resolve6(hostname))]);
  } catch (e) {
    throw new GuardError(`DNS resolution failed (${e?.code || "error"}).`, 502);
  }
  const all = [...v4, ...v6];
  if (!all.length) {
    if (resolver.resolveNs && !(await resolverHealthy(resolver))) throw new GuardError(DNS_UNAVAILABLE, 503);
    throw new GuardError(`${hostname} does not resolve to any address.`, 422);
  }
  if (!opts.allowPrivate) {
    const bad = all.filter((ip) => !isPublicAddress(ip));
    if (bad.length) throw new GuardError("This host resolves to a private, internal or reserved address, so it can't be checked.", 403);
  }
  return v4.length ? { address: v4[0], family: 4, all } : { address: v6[0], family: 6, all };
};
