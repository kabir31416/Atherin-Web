#!/usr/bin/env node
// @ts-check
/**
 * Atherin Lab API — minimal, dependency-free HTTP service for the Developer Lab's
 * server-side checks. Run: `node server/lab/server.mjs` (add `--dev` to allow localhost origins).
 *
 * Privacy: request bodies are never logged or persisted; logs record only
 * endpoint, status and duration.
 */
import http from "node:http";
import { promises as dnsPromises } from "node:dns";
import { pathToFileURL } from "node:url";
import { loadConfig } from "./config.mjs";
import { GuardError } from "./guard.mjs";
import { createLimiter } from "./ratelimit.mjs";
import * as h from "./handlers.mjs";

const MAX_BODY = 4096;

export const ROUTES = {
  dns: h.dns,
  "email-auth": h.emailAuth,
  ssl: h.ssl,
  headers: h.headers,
  redirects: h.redirects,
  robots: h.robots,
  sitemap: h.sitemap,
  page: h.page,
  whois: h.whois,
  ip: h.ip,
};

const SECURITY_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  "Cross-Origin-Resource-Policy": "same-site",
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let size = 0;
    let over = false;
    /** @type {Buffer[]} */
    const chunks = [];
    if (Number(req.headers["content-length"]) > MAX_BODY) over = true;
    req.on("data", (c) => {
      if (over) return; // keep draining (discarding) so a 413 can be delivered
      size += c.length;
      if (size > MAX_BODY) {
        over = true;
        chunks.length = 0;
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => (over ? reject(new GuardError("Request body too large.", 413)) : resolve(Buffer.concat(chunks).toString("utf8"))));
    req.on("error", reject);
  });

/**
 * @param {ReturnType<typeof loadConfig>} config
 * @param {{ resolver?: any, dev?: boolean, log?: (entry: object) => void }} [opts]
 */
export const createServer = (config, opts = {}) => {
  const resolver = opts.resolver ?? (() => {
    const r = new dnsPromises.Resolver({ timeout: 3000, tries: 2 });
    r.setServers(config.dnsServers);
    return r;
  })();
  const limiter = createLimiter({ perMinute: config.rateLimitPerMinute, maxConcurrentPerClient: config.maxConcurrentPerClient, maxConcurrentGlobal: config.maxConcurrentGlobal });
  const log = opts.log ?? ((e) => console.log(JSON.stringify(e)));
  const devOrigin = (o) => opts.dev && /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(o);
  const originAllowed = (o) => config.allowedOrigins.includes(o) || devOrigin(o);

  const server = http.createServer(async (req, res) => {
    const started = Date.now();
    const url = new URL(req.url ?? "/", "http://lab.local");
    const endpoint = url.pathname.replace(/^\/api\/lab\/?/, "").replace(/\/$/, "");
    const origin = req.headers.origin;
    /** @type {Record<string, string>} */
    const headers = { ...SECURITY_HEADERS };
    if (origin && originAllowed(origin)) {
      headers["Access-Control-Allow-Origin"] = origin;
      headers.Vary = "Origin";
    }
    const send = (status, data) => {
      if (res.headersSent) return;
      res.writeHead(status, headers);
      res.end(JSON.stringify(data));
      // Never log inputs, client addresses or results
      log({ t: new Date().toISOString(), endpoint: endpoint || "/", status, ms: Date.now() - started });
    };

    if (req.method === "OPTIONS") {
      if (!origin || !originAllowed(origin)) return send(403, { error: "Origin not allowed." });
      headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
      headers["Access-Control-Allow-Headers"] = "Content-Type";
      headers["Access-Control-Max-Age"] = "600";
      return send(204, {});
    }
    if (endpoint === "health" && req.method === "GET") return send(200, { ok: true, endpoints: Object.keys(ROUTES) });
    const handler = Object.prototype.hasOwnProperty.call(ROUTES, endpoint) ? ROUTES[/** @type {keyof typeof ROUTES} */ (endpoint)] : null;
    if (!handler) return send(404, { error: "Unknown endpoint." });
    if (req.method !== "POST") {
      headers.Allow = "POST";
      return send(405, { error: "Use POST." });
    }
    if (origin && !originAllowed(origin)) return send(403, { error: "Origin not allowed." });
    if (!String(req.headers["content-type"] || "").toLowerCase().startsWith("application/json")) return send(415, { error: "Content-Type must be application/json." });

    const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    const clientIp = (config.trustProxy && fwd) || req.socket.remoteAddress || "unknown";
    const slot = limiter.acquire(clientIp);
    if (!slot.ok) {
      headers["Retry-After"] = String(slot.retryAfter);
      return send(429, { error: slot.reason });
    }
    try {
      const raw = await readBody(req);
      let body;
      try {
        body = raw ? JSON.parse(raw) : {};
      } catch {
        throw new GuardError("Invalid JSON body.");
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) throw new GuardError("Body must be a JSON object.");
      const data = await handler(body, { resolver, userAgent: config.userAgent, clientIp });
      send(200, data);
    } catch (e) {
      if (e instanceof GuardError) send(e.status, { error: e.message });
      else {
        log({ t: new Date().toISOString(), endpoint, level: "error", kind: /** @type {any} */ (e)?.code || /** @type {any} */ (e)?.name || "Error" });
        send(500, { error: "Internal error." });
      }
    } finally {
      slot.release();
    }
  });
  server.requestTimeout = 30_000;
  server.headersTimeout = 10_000;
  server.on("close", () => limiter.stop());
  return server;
};

// CLI entry
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const config = loadConfig();
  const dev = process.argv.includes("--dev");
  createServer(config, { dev }).listen(config.port, config.host, () => {
    console.log(`Atherin Lab API listening on http://${config.host}:${config.port}/api/lab${dev ? " (dev: localhost origins allowed)" : ""}`);
  });
}
