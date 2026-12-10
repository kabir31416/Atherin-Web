// @ts-check
/** Runtime configuration for the Atherin Lab API — all from environment variables. */

const list = (v, fallback) =>
  (v ?? fallback)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const int = (v, fallback, min, max) => {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

export const loadConfig = (env = process.env) => ({
  host: env.LAB_HOST || "127.0.0.1",
  port: int(env.LAB_PORT, 8787, 1, 65535),
  /** Origins allowed to call the API cross-origin (same-origin via reverse proxy needs none). */
  allowedOrigins: list(env.LAB_ALLOWED_ORIGINS, "https://atherin.cc,https://www.atherin.cc"),
  /** Trust X-Forwarded-For (only when behind a reverse proxy you control). */
  trustProxy: env.LAB_TRUST_PROXY === "1" || env.LAB_TRUST_PROXY === "true",
  /** Public recursive resolvers used for DNS lookups and SSRF validation. */
  dnsServers: list(env.LAB_DNS_SERVERS, "1.1.1.1,8.8.8.8"),
  rateLimitPerMinute: int(env.LAB_RATE_LIMIT, 30, 1, 1000),
  maxConcurrentPerClient: int(env.LAB_MAX_CONCURRENT, 3, 1, 50),
  maxConcurrentGlobal: int(env.LAB_MAX_CONCURRENT_GLOBAL, 32, 1, 1000),
  userAgent: env.LAB_USER_AGENT || "AtherinDevLab/1.0 (+https://atherin.cc/tools)",
});
