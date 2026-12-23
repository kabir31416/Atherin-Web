// @ts-check
/** Runtime configuration for the Atherin Panel API — all from environment variables. */
import path from "node:path";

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
  host: env.PANEL_HOST || "127.0.0.1",
  port: int(env.PANEL_PORT, 8788, 1, 65535),
  /** SQLite database file. Keep it outside the web root and back it up. */
  dbPath: env.PANEL_DB_PATH || path.resolve(process.cwd(), "data", "panel.db"),
  /** Browser origins allowed to call the API (same-origin through the reverse proxy). */
  allowedOrigins: list(env.PANEL_ALLOWED_ORIGINS, "https://atherin.cc,https://www.atherin.cc"),
  /** Mark the session cookie Secure. Only turn off for local http development. */
  secureCookie: env.PANEL_INSECURE_COOKIE !== "1",
  /** Trust X-Forwarded-For (only behind a reverse proxy you control). */
  trustProxy: env.PANEL_TRUST_PROXY === "1" || env.PANEL_TRUST_PROXY === "true",
  /** Sessions end after this much inactivity, and in any case after the absolute lifetime. */
  sessionIdleMinutes: int(env.PANEL_SESSION_IDLE_MINUTES, 120, 5, 7 * 24 * 60),
  sessionMaxHours: int(env.PANEL_SESSION_MAX_HOURS, 24 * 7, 1, 24 * 90),
});
