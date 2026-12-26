#!/usr/bin/env node
// @ts-check
/**
 * Panel administration from the server's shell (never over the network):
 *   npm run panel:admin -- --email you@example.com --name "Your Name"           create an admin
 *   npm run panel:admin -- --email you@example.com --reset                      reset a password
 * The password is read from PANEL_ADMIN_PASSWORD if set, otherwise asked for
 * on the terminal without echo. It is never printed or logged.
 */
import readline from "node:readline";
import { loadConfig } from "./config.mjs";
import { openDb } from "./db.mjs";
import { hashPassword, passwordProblem } from "./auth.mjs";

const args = process.argv.slice(2);
const arg = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const email = String(arg("email") ?? "").trim().toLowerCase();
const name = String(arg("name") ?? "").trim();
const reset = args.includes("--reset");

const ask = (q) =>
  new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    // @ts-ignore — mute echo while typing the password
    rl._writeToOutput = (s) => (s.includes(q) ? process.stdout.write(s) : undefined);
    rl.question(q, (a) => (rl.close(), process.stdout.write("\n"), resolve(a)));
  });

const main = async () => {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Pass --email with a valid address.");
  if (!reset && !name) throw new Error('Pass --name "Full Name" (or --reset to change a password).');
  let password = process.env.PANEL_ADMIN_PASSWORD;
  if (!password) {
    if (!process.stdin.isTTY) throw new Error("Set PANEL_ADMIN_PASSWORD or run in a terminal.");
    password = String(await ask("Password: "));
    const again = String(await ask("Repeat password: "));
    if (password !== again) throw new Error("Passwords do not match.");
  }
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);
  const db = openDb(loadConfig().dbPath);
  const t = Date.now();
  const existing = /** @type {any} */ (db.prepare("SELECT id FROM users WHERE email = ?").get(email));
  if (reset) {
    if (!existing) throw new Error("No user with that email.");
    db.prepare("UPDATE users SET password_hash = ?, password_changed_at = ?, failed_attempts = 0, locked_until = NULL, active = 1 WHERE id = ?").run(hashPassword(password), t, existing.id);
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(existing.id);
    db.prepare("INSERT INTO audit_log (at, user_id, action, entity, entity_id, detail) VALUES (?, NULL, 'user.reset', 'user', ?, 'via server CLI')").run(t, existing.id);
    console.log(`Password reset for ${email}. Their sessions were signed out.`);
  } else {
    if (existing) throw new Error("A user with that email already exists. Use --reset to change the password.");
    const r = db.prepare("INSERT INTO users (email, name, role, password_hash, password_changed_at, created_at) VALUES (?, ?, 'admin', ?, ?, ?)").run(email, name, hashPassword(password), t, t);
    db.prepare("INSERT INTO audit_log (at, user_id, action, entity, entity_id, detail) VALUES (?, NULL, 'user.create', 'user', ?, 'admin via server CLI')").run(t, Number(r.lastInsertRowid));
    console.log(`Administrator ${email} created.`);
  }
  db.close();
};

main().catch((e) => {
  console.error(`Error: ${e.message}`);
  process.exit(1);
});
