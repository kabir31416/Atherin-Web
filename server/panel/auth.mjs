// @ts-check
/**
 * Passwords (scrypt), sessions (random tokens, stored only as SHA-256 hashes)
 * and login throttling (per-account lockout + per-client attempt window).
 */
import crypto from "node:crypto";

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };
export const MIN_PASSWORD = 10;
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;

/** @param {string} password */
export const hashPassword = (password) => {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password.normalize("NFKC"), salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString("base64")}$${key.toString("base64")}`;
};

/** @param {string} password @param {string} stored */
export const verifyPassword = (password, stored) => {
  const [alg, N, r, p, saltB64, keyB64] = String(stored).split("$");
  if (alg !== "scrypt") return false;
  const expected = Buffer.from(keyB64, "base64");
  const key = crypto.scryptSync(password.normalize("NFKC"), Buffer.from(saltB64, "base64"), expected.length, { N: Number(N), r: Number(r), p: Number(p) });
  return crypto.timingSafeEqual(key, expected);
};

/** Hash used for unknown accounts, so a login takes the same time either way */
const DUMMY_HASH = hashPassword(crypto.randomBytes(12).toString("hex"));

/** @param {string} pw @returns {string | null} problem, or null when acceptable */
export const passwordProblem = (pw) => {
  if (typeof pw !== "string" || pw.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  if (pw.length > 200) return "Use at most 200 characters.";
  if (!/[a-zA-Z]/.test(pw) || !/[^a-zA-Z]/.test(pw)) return "Mix letters with numbers or symbols.";
  return null;
};

const sha256 = (/** @type {string} */ s) => crypto.createHash("sha256").update(s).digest("hex");

/**
 * @param {import("node:sqlite").DatabaseSync} db
 * @param {{ sessionIdleMinutes: number, sessionMaxHours: number }} cfg
 */
export const createAuth = (db, cfg, now = () => Date.now()) => {
  const idleMs = cfg.sessionIdleMinutes * 60 * 1000;

  /** @param {string} email @param {string} password */
  const login = (email, password, userAgent = "") => {
    const user = /** @type {any} */ (db.prepare("SELECT * FROM users WHERE email = ?").get(String(email).trim()));
    if (!user) {
      verifyPassword(String(password), DUMMY_HASH);
      return { ok: false, reason: "invalid" };
    }
    const t = now();
    if (user.locked_until && user.locked_until > t) {
      verifyPassword(String(password), DUMMY_HASH);
      return { ok: false, reason: "locked", retryAfter: Math.ceil((user.locked_until - t) / 1000) };
    }
    const good = verifyPassword(String(password), user.password_hash);
    if (!good || !user.active) {
      if (!good) {
        const fails = user.failed_attempts + 1;
        db.prepare("UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?").run(fails >= MAX_FAILS ? 0 : fails, fails >= MAX_FAILS ? t + LOCK_MS : null, user.id);
      }
      return { ok: false, reason: "invalid" };
    }
    db.prepare("UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = ? WHERE id = ?").run(t, user.id);
    const token = crypto.randomBytes(32).toString("base64url");
    db.prepare("INSERT INTO sessions (token_hash, user_id, created_at, last_seen_at, expires_at, user_agent) VALUES (?, ?, ?, ?, ?, ?)").run(
      sha256(token),
      user.id,
      t,
      t,
      t + cfg.sessionMaxHours * 3600 * 1000,
      String(userAgent).slice(0, 200),
    );
    return { ok: true, token, user: publicUser(user) };
  };

  /** @param {string | undefined} token */
  const session = (token) => {
    if (!token) return null;
    const t = now();
    const row = /** @type {any} */ (
      db.prepare("SELECT s.*, u.id AS uid, u.email, u.name, u.role, u.active FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?").get(sha256(token))
    );
    if (!row) return null;
    if (!row.active || row.expires_at <= t || row.last_seen_at + idleMs <= t) {
      db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(row.token_hash);
      return null;
    }
    if (t - row.last_seen_at > 60_000) db.prepare("UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?").run(t, row.token_hash);
    return { id: row.uid, email: row.email, name: row.name, role: row.role };
  };

  /** @param {string | undefined} token */
  const logout = (token) => {
    if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
  };

  /** End every session of a user, optionally keeping one */
  const endSessions = (/** @type {number} */ userId, /** @type {string | undefined} */ keepToken) => {
    if (keepToken) db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").run(userId, sha256(keepToken));
    else db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  };

  const purgeExpired = () => db.prepare("DELETE FROM sessions WHERE expires_at <= ? OR last_seen_at <= ?").run(now(), now() - idleMs);

  return { login, session, logout, endSessions, purgeExpired };
};

/** @param {any} u */
export const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, active: !!u.active, lastLoginAt: u.last_login_at ?? null });

/** Sliding-window counter of failed sign-ins per client key (IP) */
export const createAttemptLimiter = (max = 10, windowMs = 15 * 60 * 1000, now = () => Date.now()) => {
  /** @type {Map<string, number[]>} */
  const hits = new Map();
  const recent = (key) => {
    const t = now();
    const list = (hits.get(key) ?? []).filter((x) => x > t - windowMs);
    if (list.length) hits.set(key, list);
    else hits.delete(key);
    return list;
  };
  return {
    /** @param {string} key */
    check(key) {
      const list = recent(key);
      if (list.length >= max) return { ok: false, retryAfter: Math.max(1, Math.ceil((list[0] + windowMs - now()) / 1000)) };
      return { ok: true };
    },
    /** @param {string} key */
    fail(key) {
      const list = recent(key);
      list.push(now());
      hits.set(key, list);
      if (hits.size > 10_000) for (const k of [...hits.keys()]) recent(k);
    },
  };
};
