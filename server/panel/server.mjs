#!/usr/bin/env node
// @ts-check
/**
 * Atherin Panel API — login-protected management of clients, quotations,
 * invoices and payments. Dependency-free: Node 22+ (node:sqlite).
 * Run: `node server/panel/server.mjs` (add `--dev` for local http + localhost origins).
 *
 * Security: HttpOnly SameSite=Strict session cookie (token stored only as a hash),
 * Origin check plus a custom header on every state-changing request (CSRF),
 * scrypt passwords, account lockout + per-IP login throttling, strict JSON bodies,
 * no request bodies in logs.
 */
import http from "node:http";
import { pathToFileURL } from "node:url";
import { loadConfig } from "./config.mjs";
import { openDb } from "./db.mjs";
import { createAttemptLimiter, createAuth } from "./auth.mjs";
import { HttpError, audit, handlers as h } from "./handlers.mjs";

const MAX_BODY = 256 * 1024;
export const COOKIE = "atherin_panel";

/** [method, pattern, handler, { public?, admin? }] */
const ROUTES = /** @type {const} */ ([
  ["GET", "/me", h.me],
  ["POST", "/me/password", h.changePassword],
  ["GET", "/dashboard", h.dashboard],
  ["GET", "/settings", h.getSettings],
  ["PUT", "/settings", h.putSettings],
  ["GET", "/clients", h.listClients],
  ["POST", "/clients", h.createClient],
  ["GET", "/clients/:id", h.getClient],
  ["PUT", "/clients/:id", h.updateClient],
  ["DELETE", "/clients/:id", h.deleteClient],
  ["GET", "/documents", h.listDocuments],
  ["GET", "/documents.csv", h.exportCsv],
  ["POST", "/documents", h.createDocument],
  ["GET", "/documents/:id", h.getDocument],
  ["PUT", "/documents/:id", h.updateDocument],
  ["DELETE", "/documents/:id", h.deleteDocument],
  ["POST", "/documents/:id/status", h.setStatus],
  ["POST", "/documents/:id/convert", h.convertToInvoice],
  ["POST", "/documents/:id/duplicate", h.duplicateDocument],
  ["POST", "/documents/:id/payments", h.addPayment],
  ["DELETE", "/payments/:id", h.deletePayment],
  ["GET", "/users", h.listUsers],
  ["POST", "/users", h.createUser],
  ["PUT", "/users/:id", h.updateUser],
  ["GET", "/audit", h.listAudit],
]);

const match = (method, path) => {
  let allowed = false;
  for (const [m, pattern, fn] of ROUTES) {
    const ps = pattern.split("/");
    const xs = path.split("/");
    if (ps.length !== xs.length) continue;
    /** @type {Record<string, string>} */
    const params = {};
    let ok = true;
    for (let i = 0; i < ps.length; i++) {
      if (ps[i].startsWith(":")) params[ps[i].slice(1)] = decodeURIComponent(xs[i]);
      else if (ps[i] !== xs[i]) ok = false;
    }
    if (!ok) continue;
    if (m === method) return { fn, params };
    allowed = true;
  }
  return allowed ? { methodNotAllowed: true } : null;
};

const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Frame-Options": "DENY",
};

const parseCookies = (header = "") =>
  Object.fromEntries(
    header
      .split(";")
      .map((p) => p.trim().split("="))
      .filter(([k, v]) => k && v !== undefined)
      .map(([k, ...v]) => [k, decodeURIComponent(v.join("="))]),
  );

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let size = 0;
    let over = Number(req.headers["content-length"]) > MAX_BODY;
    /** @type {Buffer[]} */
    const chunks = [];
    req.on("data", (c) => {
      if (over) return;
      size += c.length;
      if (size > MAX_BODY) {
        over = true;
        chunks.length = 0;
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => (over ? reject(new HttpError(413, "Request body too large.")) : resolve(Buffer.concat(chunks).toString("utf8"))));
    req.on("error", reject);
  });

/**
 * @param {ReturnType<typeof loadConfig>} config
 * @param {{ db?: import("node:sqlite").DatabaseSync, dev?: boolean, log?: (e: object) => void, now?: () => number }} [opts]
 */
export const createServer = (config, opts = {}) => {
  const db = opts.db ?? openDb(config.dbPath);
  const auth = createAuth(db, config, opts.now);
  const loginLimiter = createAttemptLimiter(10, 15 * 60 * 1000, opts.now);
  const log = opts.log ?? ((e) => console.log(JSON.stringify(e)));
  const devOrigin = (o) => opts.dev && /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(o);
  const secure = config.secureCookie && !opts.dev;

  const setCookie = (res, value, maxAgeSec) =>
    res.setHeader(
      "Set-Cookie",
      `${COOKIE}=${value}; Path=/api/panel; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSec}${secure ? "; Secure" : ""}`,
    );

  const clientKey = (req) => {
    if (config.trustProxy) {
      const xf = String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim();
      if (xf) return xf;
    }
    return req.socket.remoteAddress ?? "unknown";
  };

  const purge = setInterval(() => auth.purgeExpired(), 10 * 60 * 1000);
  purge.unref();

  const server = http.createServer(async (req, res) => {
    const started = Date.now();
    const url = new URL(req.url ?? "/", "http://panel.local");
    const path = url.pathname.replace(/^\/api\/panel/, "") || "/";
    const method = req.method ?? "GET";
    /** @type {number} */
    let status = 200;
    const send = (code, payload, headers = {}) => {
      status = code;
      res.writeHead(code, { ...SECURITY_HEADERS, "Content-Type": "application/json; charset=utf-8", ...headers });
      res.end(JSON.stringify(payload));
    };

    try {
      if (!url.pathname.startsWith("/api/panel/") && url.pathname !== "/api/panel") throw new HttpError(404, "Not found.");

      // CSRF: state-changing requests must come from an allowed origin and carry our header.
      const mutating = !["GET", "HEAD", "OPTIONS"].includes(method);
      if (mutating) {
        const origin = String(req.headers.origin ?? "");
        const host = String(req.headers.host ?? "");
        const sameOrigin = origin && (origin === `https://${host}` || origin === `http://${host}`);
        if (origin && !(sameOrigin || config.allowedOrigins.includes(origin) || devOrigin(origin))) throw new HttpError(403, "Origin not allowed.");
        if (req.headers["x-atherin-panel"] !== "1") throw new HttpError(403, "Missing request header.");
        const hasBody = Number(req.headers["content-length"] ?? 0) > 0 || req.headers["transfer-encoding"] !== undefined;
        if (hasBody && !String(req.headers["content-type"] ?? "").startsWith("application/json")) throw new HttpError(415, "Send JSON.");
      }

      if (method === "GET" && path === "/health") return send(200, { ok: true });

      const token = parseCookies(req.headers.cookie)[COOKIE];

      if (path === "/login") {
        if (method !== "POST") throw new HttpError(405, "Method not allowed.");
        const key = clientKey(req);
        const limited = loginLimiter.check(key);
        if (!limited.ok) return send(429, { error: "Too many sign-in attempts. Try again later." }, { "Retry-After": String(limited.retryAfter) });
        let body;
        try {
          body = JSON.parse((await readBody(req)) || "{}");
        } catch (e) {
          if (e instanceof HttpError) throw e;
          throw new HttpError(400, "Invalid JSON.");
        }
        const r = auth.login(String(body?.email ?? "").slice(0, 254), String(body?.password ?? "").slice(0, 200), String(req.headers["user-agent"] ?? ""));
        if (!r.ok) {
          loginLimiter.fail(key);
          if (r.reason === "locked") return send(429, { error: "This account is temporarily locked after repeated failed sign-ins. Try again later." }, { "Retry-After": String(r.retryAfter) });
          return send(401, { error: "Email or password is incorrect." });
        }
        audit(db, r.user, "login", "user", r.user.id);
        setCookie(res, r.token, config.sessionMaxHours * 3600);
        return send(200, { user: r.user });
      }

      if (path === "/logout") {
        if (method !== "POST") throw new HttpError(405, "Method not allowed.");
        auth.logout(token);
        setCookie(res, "", 0);
        return send(200, { ok: true });
      }

      const route = match(method, path);
      if (!route) throw new HttpError(404, "Not found.");
      if ("methodNotAllowed" in route) throw new HttpError(405, "Method not allowed.");

      const user = auth.session(token);
      if (!user) {
        if (token) setCookie(res, "", 0);
        throw new HttpError(401, "Please sign in.");
      }

      let body = null;
      if (mutating && method !== "DELETE") {
        const raw = await readBody(req);
        try {
          body = raw ? JSON.parse(raw) : {};
        } catch {
          throw new HttpError(400, "Invalid JSON.");
        }
      }

      const out = /** @type {any} */ (route.fn)({ db, user, body, params: route.params, query: url.searchParams, auth, token });
      if (out.raw !== undefined) {
        status = 200;
        res.writeHead(200, {
          ...SECURITY_HEADERS,
          "Content-Type": out.contentType,
          "Content-Disposition": `attachment; filename="${out.filename}"`,
        });
        res.end(out.raw);
        return;
      }
      return send(out.status ?? 200, out.body);
    } catch (e) {
      if (e instanceof HttpError) return send(e.status, { error: e.message, ...(e.fields ? { fields: e.fields } : {}) });
      log({ level: "error", path, method, message: e instanceof Error ? e.message : String(e) });
      return send(500, { error: "Something went wrong on the server." });
    } finally {
      log({ at: new Date().toISOString(), method, path: path.replace(/\/\d+(?=\/|$)/g, "/:id"), status, ms: Date.now() - started });
    }
  });
  server.on("close", () => clearInterval(purge));
  return { server, db };
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const config = loadConfig();
  const dev = process.argv.includes("--dev");
  const { server, db } = createServer(config, { dev });
  const users = Number(/** @type {any} */ (db.prepare("SELECT COUNT(*) AS n FROM users").get()).n);
  server.listen(config.port, config.host, () => {
    console.log(`Atherin Panel API on http://${config.host}:${config.port}${dev ? " (dev)" : ""} — db ${config.dbPath}`);
    if (!users) console.log("No users yet. Create the first administrator with: npm run panel:admin -- --email you@example.com --name \"Your Name\"");
  });
  const stop = () => server.close(() => (db.close(), process.exit(0)));
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}
