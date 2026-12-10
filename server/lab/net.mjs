// @ts-check
/**
 * Outbound HTTP(S) with SSRF protection:
 *  - each hop's host is validated and resolved via resolvePublic(); the socket is pinned
 *    to that validated IP through a custom `lookup` (no second, unvalidated resolution)
 *  - redirects are followed manually (max 6) and each Location is re-validated
 *  - per-hop and overall timeouts, streamed response-size caps, no cookies / auth
 */
import http from "node:http";
import https from "node:https";
import zlib from "node:zlib";
import { GuardError, resolvePublic, validateUrl } from "./guard.mjs";

export const DEFAULTS = { maxRedirects: 6, hopTimeoutMs: 8000, totalTimeoutMs: 15000, maxBytes: 1024 * 1024 };

/**
 * @typedef {{ url: string, status: number, statusText: string, headers: Record<string, string | string[]>, location?: string, address: string, ms: number }} Hop
 * testPort is honoured only together with allowPrivate — both are test-suite hooks the HTTP server never sets.
 * @typedef {{ resolver: any, userAgent: string, allowPrivate?: boolean, testPort?: number, maxRedirects?: number, hopTimeoutMs?: number, totalTimeoutMs?: number, maxBytes?: number, readBody?: boolean, accept?: string, method?: "GET" | "HEAD" }} FetchOptions
 */

/** Perform a single request to a pre-validated URL, pinned to `address`. */
const requestOnce = (/** @type {URL} */ url, /** @type {{address: string, family: 4|6}} */ pin, /** @type {FetchOptions & {deadline: number}} */ o) =>
  new Promise((resolve, reject) => {
    const started = Date.now();
    const mod = url.protocol === "https:" ? https : http;
    const timeout = Math.max(1, Math.min(o.hopTimeoutMs ?? DEFAULTS.hopTimeoutMs, o.deadline - Date.now()));
    const req = mod.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        port: o.allowPrivate && o.testPort ? o.testPort : url.port || (url.protocol === "https:" ? 443 : 80),
        path: `${url.pathname}${url.search}`,
        method: o.method ?? "GET",
        servername: url.hostname, // SNI + certificate hostname check use the name, not the IP
        // DNS pinning: always connect to the address we validated
        lookup: (_host, opts, cb) => {
          if (opts && /** @type {any} */ (opts).all) cb(null, [{ address: pin.address, family: pin.family }]);
          else cb(null, pin.address, pin.family);
        },
        agent: false,
        headers: {
          "User-Agent": o.userAgent,
          Accept: o.accept ?? "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Encoding": "gzip, deflate, br",
          Connection: "close",
        },
        timeout,
      },
      (res) => {
        const hop = {
          url: url.href,
          status: res.statusCode ?? 0,
          statusText: res.statusMessage ?? "",
          headers: /** @type {Record<string, string | string[]>} */ ({ ...res.headers }),
          address: pin.address,
          ms: Date.now() - started,
        };
        const isRedirect = hop.status >= 300 && hop.status < 400 && res.headers.location;
        if (!o.readBody || isRedirect || o.method === "HEAD") {
          res.destroy();
          return resolve({ hop, body: null, truncated: false });
        }
        const max = o.maxBytes ?? DEFAULTS.maxBytes;
        const declared = Number(res.headers["content-length"]);
        if (Number.isFinite(declared) && declared > max * 20) {
          res.destroy();
          return reject(new GuardError(`Response is too large (${declared} bytes).`, 413));
        }
        const enc = String(res.headers["content-encoding"] || "").toLowerCase();
        /** @type {NodeJS.ReadableStream} */
        let stream = res;
        if (enc === "gzip" || enc === "x-gzip") stream = res.pipe(zlib.createGunzip());
        else if (enc === "deflate") stream = res.pipe(zlib.createInflate());
        else if (enc === "br") stream = res.pipe(zlib.createBrotliDecompress());
        /** @type {Buffer[]} */
        const chunks = [];
        let size = 0;
        let truncated = false;
        stream.on("data", (/** @type {Buffer} */ c) => {
          if (truncated) return;
          size += c.length;
          if (size > max) {
            chunks.push(c.subarray(0, c.length - (size - max)));
            truncated = true;
            res.destroy();
            resolve({ hop, body: Buffer.concat(chunks), truncated: true });
            return;
          }
          chunks.push(c);
        });
        stream.on("end", () => !truncated && resolve({ hop, body: Buffer.concat(chunks), truncated: false }));
        stream.on("error", (e) => !truncated && reject(new GuardError(`Failed to read the response (${/** @type {any} */ (e).code || "decode error"}).`, 502)));
      },
    );
    req.on("timeout", () => req.destroy(Object.assign(new Error("timeout"), { code: "ETIMEDOUT" })));
    req.on("error", (e) => {
      const code = /** @type {any} */ (e).code;
      if (code === "ETIMEDOUT") reject(new GuardError("The server took too long to respond.", 504));
      else if (code === "ECONNREFUSED") reject(new GuardError("Connection refused.", 502));
      else if (code === "ECONNRESET") reject(new GuardError("Connection was reset by the server.", 502));
      else if (/CERT|SSL|TLS|SELF_SIGNED|UNABLE_TO/i.test(String(code))) reject(new GuardError(`TLS error: ${code}.`, 502));
      else reject(new GuardError(`Request failed (${code || "network error"}).`, 502));
    });
    req.end();
  });

/**
 * Fetch a URL following redirects safely.
 * @param {string} rawUrl
 * @param {FetchOptions} o
 */
export const safeFetch = async (rawUrl, o) => {
  const deadline = Date.now() + (o.totalTimeoutMs ?? DEFAULTS.totalTimeoutMs);
  /** @type {Hop[]} */
  const chain = [];
  let url = validateUrl(rawUrl);
  const seen = new Set();
  for (let i = 0; ; i++) {
    seen.add(url.href);
    if (Date.now() > deadline) throw new GuardError("The check exceeded its time limit.", 504);
    const pin = await resolvePublic(url.hostname, o.resolver, { allowPrivate: o.allowPrivate });
    const { hop, body, truncated } = await requestOnce(url, pin, { ...o, deadline });
    const loc = hop.headers.location;
    if (hop.status >= 300 && hop.status < 400 && loc) {
      let next;
      try {
        next = new URL(String(Array.isArray(loc) ? loc[0] : loc), url);
      } catch {
        chain.push({ ...hop, location: String(loc) });
        return { chain, final: hop, body: null, truncated: false, stopped: "Invalid Location header." };
      }
      chain.push({ ...hop, location: next.href });
      if (seen.has(next.href)) return { chain, final: hop, body: null, truncated: false, stopped: "Redirect loop detected." };
      if (i + 1 > (o.maxRedirects ?? DEFAULTS.maxRedirects)) return { chain, final: hop, body: null, truncated: false, stopped: `Stopped after ${o.maxRedirects ?? DEFAULTS.maxRedirects} redirects.` };
      try {
        url = validateUrl(next.href); // re-validate scheme, port, credentials, hostname
      } catch (e) {
        return { chain, final: hop, body: null, truncated: false, stopped: `Redirect target refused: ${/** @type {Error} */ (e).message}` };
      }
      continue;
    }
    chain.push(hop);
    return { chain, final: hop, body, truncated, stopped: null };
  }
};

/** Strip cookie values: keep only the name and attributes (never echo session tokens). */
export const redactSetCookie = (/** @type {string | string[] | undefined} */ v) => {
  const list = Array.isArray(v) ? v : v ? [v] : [];
  return list.map((c) => {
    const [pair, ...attrs] = c.split(";");
    const name = pair.split("=")[0].trim();
    return [`${name}=<redacted>`, ...attrs.map((a) => a.trim())].join("; ");
  });
};

/** Headers safe to echo back (cookie values redacted). */
export const publicHeaders = (/** @type {Record<string, string | string[]>} */ h) => {
  /** @type {Record<string, string | string[]>} */
  const out = {};
  for (const [k, v] of Object.entries(h)) {
    if (v === undefined) continue;
    out[k] = k === "set-cookie" ? redactSetCookie(v) : v;
  }
  return out;
};
