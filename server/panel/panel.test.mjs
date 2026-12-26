// Panel API tests: run with `npm test`. Uses an in-memory database and a real HTTP server.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openDb } from "./db.mjs";
import { hashPassword, passwordProblem, verifyPassword } from "./auth.mjs";
import { createServer, COOKIE } from "./server.mjs";
import { loadConfig } from "./config.mjs";
import { computeTotals, displayStatus, formatTaka, parseTaka, takaInWords } from "../../shared/panel-calc.mjs";

describe("panel maths", () => {
  it("computes totals in integer paisa", () => {
    const t = computeTotals({ items: [{ qty: 1.5, unitPrice: 100000 }, { qty: 2, unitPrice: 33333 }], discountType: "percent", discountValue: 1000, taxRate: 1500 });
    expect(t).toEqual({ lines: [150000, 66666], subtotal: 216666, discount: 21667, tax: 29250, total: 224249 });
    expect(computeTotals({ items: [{ qty: 1, unitPrice: 500 }], discountType: "fixed", discountValue: 9999 }).total).toBe(0);
  });
  it("formats and parses taka", () => {
    expect(formatTaka(12345650)).toBe("Tk 1,23,456.50");
    expect(formatTaka(100, { symbol: false })).toBe("1.00");
    expect(parseTaka("1,25,000.5")).toBe(12500050);
    expect(parseTaka("-5")).toBeNull();
    expect(parseTaka("1.234")).toBeNull();
    expect(takaInWords(12500000)).toBe("Taka One Lakh Twenty-Five Thousand only");
    expect(takaInWords(2500000005)).toBe("Taka Two Crore Fifty Lakh and Five Paisa only");
  });
  it("derives display status", () => {
    const inv = { type: "invoice", status: "sent", dueDate: "2027-01-10", total: 1000 };
    expect(displayStatus({ ...inv, paid: 0 }, "2027-01-05")).toBe("sent");
    expect(displayStatus({ ...inv, paid: 400 }, "2027-01-05")).toBe("partial");
    expect(displayStatus({ ...inv, paid: 400 }, "2027-01-11")).toBe("overdue");
    expect(displayStatus({ ...inv, paid: 1000 }, "2027-01-11")).toBe("paid");
    expect(displayStatus({ type: "quotation", status: "sent", dueDate: "2027-01-10", total: 1 }, "2027-01-11")).toBe("expired");
  });
});

describe("passwords", () => {
  it("hashes with scrypt and verifies", () => {
    const h = hashPassword("correct horse 42");
    expect(h.startsWith("scrypt$")).toBe(true);
    expect(h).not.toContain("correct");
    expect(verifyPassword("correct horse 42", h)).toBe(true);
    expect(verifyPassword("wrong horse 42", h)).toBe(false);
  });
  it("rejects weak passwords", () => {
    expect(passwordProblem("short1")).toBeTruthy();
    expect(passwordProblem("onlyletterslong")).toBeTruthy();
    expect(passwordProblem("letters and 1 digit")).toBeNull();
  });
});

describe("panel API", () => {
  let base;
  let srv;
  let db;
  const logs = [];
  const ADMIN = { email: "admin@example.com", password: "Admin-pass-2027" };
  const STAFF = { email: "staff@example.com", password: "Staff-pass-2027" };

  beforeAll(async () => {
    db = openDb(":memory:");
    const t = Date.now();
    db.prepare("INSERT INTO users (email, name, role, password_hash, password_changed_at, created_at) VALUES (?, 'Admin', 'admin', ?, ?, ?)").run(ADMIN.email, hashPassword(ADMIN.password), t, t);
    const made = createServer({ ...loadConfig({}), secureCookie: false }, { db, dev: true, log: (e) => logs.push(e) });
    srv = made.server;
    await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    base = `http://127.0.0.1:${srv.address().port}/api/panel`;
  });
  afterAll(() => new Promise((r) => srv.close(r)));

  const call = async (method, path, { body, cookie, headers = {} } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        ...(method !== "GET" ? { "x-atherin-panel": "1", "content-type": "application/json" } : {}),
        ...(cookie ? { cookie: `${COOKIE}=${cookie}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      /* not JSON */
    }
    return { status: res.status, json, text, headers: res.headers };
  };
  const login = async (who) => {
    const r = await call("POST", "/login", { body: who });
    expect(r.status).toBe(200);
    const sc = r.headers.get("set-cookie");
    expect(sc).toContain("HttpOnly");
    expect(sc).toContain("SameSite=Strict");
    return /atherin_panel=([^;]+)/.exec(sc)[1];
  };

  let admin;
  let clientId;
  let quoteId;
  let invoiceId;

  it("requires sign-in", async () => {
    expect((await call("GET", "/me")).status).toBe(401);
    expect((await call("GET", "/dashboard", { cookie: "forged" })).status).toBe(401);
  });

  it("rejects wrong passwords with a generic message", async () => {
    const r = await call("POST", "/login", { body: { email: ADMIN.email, password: "nope-nope-1" } });
    expect(r.status).toBe(401);
    const r2 = await call("POST", "/login", { body: { email: "ghost@example.com", password: "nope-nope-1" } });
    expect(r2.json.error).toBe(r.json.error);
  });

  it("blocks cross-site and header-less writes (CSRF)", async () => {
    admin = await login(ADMIN);
    const evil = await call("POST", "/clients", { cookie: admin, body: { name: "X" }, headers: { origin: "https://evil.example" } });
    expect(evil.status).toBe(403);
    const res = await fetch(base + "/clients", { method: "POST", headers: { cookie: `${COOKIE}=${admin}`, "content-type": "application/json" }, body: "{}" });
    expect(res.status).toBe(403);
    const form = await call("POST", "/clients", { cookie: admin, body: {}, headers: { "content-type": "text/plain" } });
    expect(form.status).toBe(415);
  });

  it("stores only a hash of the session token", () => {
    const rows = db.prepare("SELECT token_hash FROM sessions").all();
    expect(rows.some((r) => r.token_hash === admin)).toBe(false);
    expect(rows[0].token_hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("creates and validates clients", async () => {
    const bad = await call("POST", "/clients", { cookie: admin, body: { name: "", email: "nope" } });
    expect(bad.status).toBe(422);
    expect(bad.json.fields).toHaveProperty("name");
    const r = await call("POST", "/clients", { cookie: admin, body: { name: "  Rahim   Uddin ", company: "Rahim Traders", email: "Rahim@Example.com", address: "Line 1\nLine 2" } });
    expect(r.status).toBe(201);
    expect(r.json.client.name).toBe("Rahim Uddin");
    expect(r.json.client.email).toBe("rahim@example.com");
    expect(r.json.client.address).toBe("Line 1\nLine 2");
    clientId = r.json.client.id;
  });

  const quoteBody = () => ({
    type: "quotation",
    clientId,
    subject: "Company website",
    issueDate: "2027-01-02",
    dueDate: "2027-02-01",
    discountType: "percent",
    discountValue: 1000,
    taxRate: 0,
    items: [
      { title: "Design", description: "5 pages", qty: 1, unitPrice: 3000000 },
      { title: "Development", qty: 2, unitPrice: 2500000 },
    ],
  });

  it("creates a quotation with numbering and server-side totals", async () => {
    const r = await call("POST", "/documents", { cookie: admin, body: { ...quoteBody(), total: 1 } });
    expect(r.status).toBe(201);
    const d = r.json.document;
    expect(d.number).toBe("ATH-Q-2027-001");
    expect(d.subtotal).toBe(8000000);
    expect(d.discountTotal).toBe(800000);
    expect(d.total).toBe(7200000);
    expect(d.items).toHaveLength(2);
    quoteId = d.id;
    const second = await call("POST", "/documents", { cookie: admin, body: quoteBody() });
    expect(second.json.document.number).toBe("ATH-Q-2027-002");
    expect((await call("DELETE", `/documents/${second.json.document.id}`, { cookie: admin })).status).toBe(200);
  });

  it("validates document input", async () => {
    const cases = [
      { items: [] },
      { issueDate: "2027-02-30" },
      { dueDate: "2026-12-01" },
      { items: [{ title: "x", qty: -1, unitPrice: 1 }] },
      { items: [{ title: "x", qty: 1, unitPrice: 1.5 }] },
      { discountValue: 20000 },
      { clientId: 99999 },
    ];
    for (const c of cases) expect((await call("POST", "/documents", { cookie: admin, body: { ...quoteBody(), ...c } })).status).toBe(422);
  });

  it("converts an accepted quotation to an invoice once", async () => {
    expect((await call("POST", `/documents/${quoteId}/status`, { cookie: admin, body: { status: "accepted" } })).status).toBe(200);
    const r = await call("POST", `/documents/${quoteId}/convert`, { cookie: admin });
    expect(r.status).toBe(201);
    const inv = r.json.document;
    expect(inv.type).toBe("invoice");
    expect(inv.number).toMatch(/^ATH-INV-\d{4}-001$/);
    expect(inv.total).toBe(7200000);
    expect(inv.source.id).toBe(quoteId);
    invoiceId = inv.id;
    expect((await call("POST", `/documents/${quoteId}/convert`, { cookie: admin })).status).toBe(409);
    // body-less POST from a browser (no content-type) must work too
    const dup = await fetch(`${base}/documents/${quoteId}/duplicate`, { method: "POST", headers: { "x-atherin-panel": "1", cookie: `${COOKIE}=${admin}` } });
    expect(dup.status).toBe(201);
    await call("DELETE", `/documents/${(await dup.json()).document.id}`, { cookie: admin });
    const q = await call("GET", `/documents/${quoteId}`, { cookie: admin });
    expect(q.json.document.status).toBe("converted");
    expect(q.json.document.derived.id).toBe(invoiceId);
    expect(q.json.document.editable).toBe(false);
  });

  it("frees the quotation when its draft invoice is deleted", async () => {
    const c = await call("POST", "/documents", { cookie: admin, body: quoteBody() });
    const qid = c.json.document.id;
    await call("POST", `/documents/${qid}/status`, { cookie: admin, body: { status: "accepted" } });
    const inv = (await call("POST", `/documents/${qid}/convert`, { cookie: admin })).json.document;
    expect((await call("DELETE", `/documents/${inv.id}`, { cookie: admin })).status).toBe(200);
    const q = (await call("GET", `/documents/${qid}`, { cookie: admin })).json.document;
    expect(q.status).toBe("accepted");
    expect(q.derived).toBeNull();
    await call("POST", `/documents/${qid}/status`, { cookie: admin, body: { status: "draft" } });
    expect((await call("DELETE", `/documents/${qid}`, { cookie: admin })).status).toBe(200);
  });

  it("records payments and derives partial / paid", async () => {
    const draft = await call("POST", `/documents/${invoiceId}/payments`, { cookie: admin, body: { date: "2027-01-05", amount: 100, method: "bKash" } });
    expect(draft.status).toBe(409);
    await call("POST", `/documents/${invoiceId}/status`, { cookie: admin, body: { status: "sent" } });
    const over = await call("POST", `/documents/${invoiceId}/payments`, { cookie: admin, body: { date: "2027-01-05", amount: 7200001, method: "bKash" } });
    expect(over.status).toBe(422);
    const p1 = await call("POST", `/documents/${invoiceId}/payments`, { cookie: admin, body: { date: "2027-01-05", amount: 3600000, method: "bKash", reference: "TX1" } });
    expect(p1.status).toBe(201);
    expect(p1.json.document.paid).toBe(3600000);
    expect(p1.json.document.balance).toBe(3600000);
    expect(["partial", "overdue"]).toContain(p1.json.document.displayStatus);
    expect((await call("PUT", `/documents/${invoiceId}`, { cookie: admin, body: { ...quoteBody(), type: "invoice" } })).status).toBe(409);
    const p2 = await call("POST", `/documents/${invoiceId}/payments`, { cookie: admin, body: { date: "2027-01-06", amount: 3600000, method: "Bank transfer" } });
    expect(p2.json.document.displayStatus).toBe("paid");
    const pid = p2.json.document.payments[1].id;
    const undo = await call("DELETE", `/payments/${pid}`, { cookie: admin });
    expect(undo.json.document.paid).toBe(3600000);
  });

  it("protects clients that have documents", async () => {
    expect((await call("DELETE", `/clients/${clientId}`, { cookie: admin })).status).toBe(409);
    const list = await call("GET", "/clients", { cookie: admin });
    expect(list.json.clients[0].paid).toBe(3600000);
  });

  it("lists, filters and exports documents", async () => {
    const r = await call("GET", "/documents?type=invoice&q=rahim", { cookie: admin });
    expect(r.json.total).toBe(1);
    expect((await call("GET", "/documents?type=invoice&q=zzz", { cookie: admin })).json.total).toBe(0);
    const csv = await call("GET", "/documents.csv?type=invoice", { cookie: admin });
    expect(csv.headers.get("content-type")).toContain("text/csv");
    expect(csv.text).toContain("ATH-INV-");
    expect(csv.text).toContain("72000.00");
  });

  it("neutralises spreadsheet formulas in CSV", async () => {
    const c = await call("POST", "/clients", { cookie: admin, body: { name: "=HYPERLINK(1)" } });
    await call("POST", "/documents", { cookie: admin, body: { ...quoteBody(), clientId: c.json.client.id } });
    const csv = await call("GET", "/documents.csv?type=quotation", { cookie: admin });
    expect(csv.text).toContain("'=HYPERLINK(1)");
  });

  it("builds the dashboard", async () => {
    const r = await call("GET", "/dashboard", { cookie: admin });
    expect(r.status).toBe(200);
    expect(r.json.months).toHaveLength(12);
    expect(r.json.receivables.amount).toBe(3600000);
  });

  it("enforces roles", async () => {
    const r = await call("POST", "/users", { cookie: admin, body: { name: "Staff", email: STAFF.email, role: "staff", password: STAFF.password } });
    expect(r.status).toBe(201);
    const staff = await login(STAFF);
    expect((await call("GET", "/users", { cookie: staff })).status).toBe(403);
    expect((await call("PUT", "/settings", { cookie: staff, body: { settings: {} } })).status).toBe(403);
    expect((await call("GET", "/audit", { cookie: staff })).status).toBe(403);
    expect((await call("GET", "/clients", { cookie: staff })).status).toBe(200);
    // deactivation ends sessions at once
    await call("PUT", `/users/${r.json.user.id}`, { cookie: admin, body: { active: false } });
    expect((await call("GET", "/me", { cookie: staff })).status).toBe(401);
  });

  it("keeps at least one admin", async () => {
    const me = (await call("GET", "/me", { cookie: admin })).json.user;
    expect((await call("PUT", `/users/${me.id}`, { cookie: admin, body: { role: "staff" } })).status).toBe(409);
  });

  it("saves settings and uses the new prefix", async () => {
    const s = (await call("GET", "/settings", { cookie: admin })).json.settings;
    const put = await call("PUT", "/settings", { cookie: admin, body: { settings: { ...s, numbering: { quotationPrefix: "q-at", invoicePrefix: "INV" } } } });
    expect(put.status).toBe(200);
    expect(put.json.settings.numbering.quotationPrefix).toBe("Q-AT");
    const d = await call("POST", "/documents", { cookie: admin, body: quoteBody() });
    expect(d.json.document.number).toMatch(/^Q-AT-2027-\d{3}$/);
    const bad = await call("PUT", "/settings", { cookie: admin, body: { settings: { ...s, numbering: { quotationPrefix: "A B", invoicePrefix: "INV" } } } });
    expect(bad.status).toBe(422);
  });

  it("locks an account after repeated failures", async () => {
    const t = Date.now();
    db.prepare("INSERT INTO users (email, name, role, password_hash, password_changed_at, created_at) VALUES ('lock@example.com', 'L', 'staff', ?, ?, ?)").run(hashPassword("Lock-pass-2027"), t, t);
    for (let i = 0; i < 5; i++) await call("POST", "/login", { body: { email: "lock@example.com", password: "bad-pass-123" }, headers: { "x-forwarded-for": `10.0.0.${i}` } });
    const r = await call("POST", "/login", { body: { email: "lock@example.com", password: "Lock-pass-2027" } });
    expect(r.status).toBe(429);
  });

  it("changes password and signs out other sessions", async () => {
    const other = await login(ADMIN);
    const wrong = await call("POST", "/me/password", { cookie: admin, body: { current: "x", next: "New-admin-pass-1" } });
    expect(wrong.status).toBe(422);
    const ok = await call("POST", "/me/password", { cookie: admin, body: { current: ADMIN.password, next: "New-admin-pass-1" } });
    expect(ok.status).toBe(200);
    expect((await call("GET", "/me", { cookie: other })).status).toBe(401);
    expect((await call("GET", "/me", { cookie: admin })).status).toBe(200);
  });

  it("records an audit trail and logs no bodies", async () => {
    const a = await call("GET", "/audit", { cookie: admin });
    const actions = a.json.entries.map((e) => e.action);
    expect(actions).toContain("quotation.convert");
    expect(actions).toContain("payment.add");
    const dump = JSON.stringify(logs);
    expect(dump).not.toContain(ADMIN.password);
    expect(dump).not.toContain("Rahim");
    expect(dump).not.toContain(admin);
  });

  it("logs out", async () => {
    expect((await call("POST", "/logout", { cookie: admin })).status).toBe(200);
    expect((await call("GET", "/me", { cookie: admin })).status).toBe(401);
  });
});

describe("login throttling per client", () => {
  it("blocks an IP after 10 failed sign-ins", async () => {
    const db = openDb(":memory:");
    const { server } = createServer({ ...loadConfig({}), secureCookie: false }, { db, dev: true, log: () => {} });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    const url = `http://127.0.0.1:${server.address().port}/api/panel/login`;
    const post = () => fetch(url, { method: "POST", headers: { "x-atherin-panel": "1", "content-type": "application/json" }, body: JSON.stringify({ email: "a@b.co", password: "wrong-pass-1" }) });
    const codes = [];
    for (let i = 0; i < 11; i++) codes.push((await post()).status);
    expect(codes.slice(0, 10).every((c) => c === 401)).toBe(true);
    expect(codes[10]).toBe(429);
    await new Promise((r) => server.close(r));
  });
});
