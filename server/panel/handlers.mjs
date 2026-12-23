// @ts-check
/**
 * Panel API handlers. Every handler receives a context and returns
 * { status?, body } — or throws HttpError. Money is integer paisa,
 * rates are basis points, quantities are numbers with up to 3 decimals.
 */
import { tx } from "./db.mjs";
import { hashPassword, passwordProblem, publicUser, verifyPassword } from "./auth.mjs";
import { computeTotals, displayStatus, qtyToMilli, todayDhaka } from "../../shared/panel-calc.mjs";

export class HttpError extends Error {
  /** @param {number} status @param {string} message @param {Record<string, string>} [fields] */
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/* ------------------------------------------------------------------ validation */

const fail = (/** @type {string} */ field, /** @type {string} */ msg) => {
  throw new HttpError(422, msg, { [field]: msg });
};
const str = (v, field, { max = 200, required = false, multiline = false } = {}) => {
  if (v === undefined || v === null) v = "";
  if (typeof v !== "string") fail(field, "Must be text.");
  let s = v.replace(/\r\n?/g, "\n");
  // strip control characters other than newline/tab
  // eslint-disable-next-line no-control-regex -- stripping control characters is the point
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  if (!multiline) s = s.replace(/\s+/g, " ");
  s = s.trim();
  if (required && !s) fail(field, "Required.");
  if (s.length > max) fail(field, `Use at most ${max} characters.`);
  return s;
};
const email = (v, field, required = false) => {
  const s = str(v, field, { max: 254, required });
  if (s && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) fail(field, "Enter a valid email address.");
  return s.toLowerCase();
};
const date = (v, field, required = true) => {
  if ((v === null || v === undefined || v === "") && !required) return null;
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) fail(field, "Use a date like 2027-01-31.");
  const d = new Date(`${v}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) fail(field, "That date does not exist.");
  return v;
};
const int = (v, field, min, max) => {
  if (typeof v !== "number" || !Number.isInteger(v) || v < min || v > max) fail(field, `Must be a whole number between ${min} and ${max}.`);
  return v;
};
const id = (v, field = "id") => int(typeof v === "string" && /^\d+$/.test(v) ? Number(v) : v, field, 1, Number.MAX_SAFE_INTEGER);
const oneOf = (v, field, options) => {
  if (!options.includes(v)) fail(field, `Must be one of: ${options.join(", ")}.`);
  return v;
};

/* ------------------------------------------------------------------ settings */

export const DEFAULT_SETTINGS = {
  company: {
    name: "Atherin",
    tagline: "Software development & digital technology company",
    address: "3rd floor, Mashjid Market, Baneshwar, Puthia, Rajshahi, Bangladesh",
    email: "support@atherin.cc",
    phone: "+880 1410 777515",
    website: "atherin.cc",
  },
  payment: {
    bank: "",
    mobile: "",
    other: "",
  },
  numbering: { quotationPrefix: "ATH-Q", invoicePrefix: "ATH-INV" },
  defaults: {
    quotationValidDays: 30,
    invoiceDueDays: 15,
    taxRate: 0,
    quotationTerms:
      "1. This quotation is valid until the date shown.\n2. Only the work listed is included; extra work is quoted separately.\n3. 50% advance on acceptance, 30% on design approval, 20% before launch.\n4. Ownership passes to the client once the final payment is received.\n5. Third-party services (domains, hosting, plugins) are subject to their providers' terms and renewals.",
    invoiceNotes: "Please use the invoice number as the payment reference. Thank you for working with Atherin.",
  },
};

const getSettings = (db) => {
  const row = /** @type {any} */ (db.prepare("SELECT value FROM settings WHERE key = 'main'").get());
  const saved = row ? JSON.parse(row.value) : {};
  const merged = {};
  for (const k of Object.keys(DEFAULT_SETTINGS)) merged[k] = { ...DEFAULT_SETTINGS[k], ...(saved[k] ?? {}) };
  return /** @type {typeof DEFAULT_SETTINGS} */ (merged);
};

const PAYMENT_METHODS = ["Bank transfer", "bKash", "Nagad", "Rocket", "Cash", "Cheque", "Card", "Other"];
const QUOTATION_STATUSES = ["draft", "sent", "accepted", "declined"];
const INVOICE_STATUSES = ["draft", "sent", "void"];

/* ------------------------------------------------------------------ helpers */

const now = () => Date.now();
const audit = (db, user, action, entity, entityId = null, detail = "") =>
  db.prepare("INSERT INTO audit_log (at, user_id, action, entity, entity_id, detail) VALUES (?, ?, ?, ?, ?, ?)").run(now(), user?.id ?? null, action, entity, entityId, String(detail).slice(0, 500));

const requireAdmin = (user) => {
  if (user.role !== "admin") throw new HttpError(403, "Only administrators can do this.");
};

const nextNumber = (db, type, issueDate) => {
  const s = getSettings(db);
  const year = Number(issueDate.slice(0, 4));
  const prefix = type === "quotation" ? s.numbering.quotationPrefix : s.numbering.invoicePrefix;
  const row = /** @type {any} */ (db.prepare("SELECT last FROM counters WHERE type = ? AND year = ?").get(type, year));
  let n = (row?.last ?? 0) + 1;
  // never collide with a number typed or imported by hand
  while (db.prepare("SELECT 1 FROM documents WHERE number = ?").get(`${prefix}-${year}-${String(n).padStart(3, "0")}`)) n++;
  db.prepare("INSERT INTO counters (type, year, last) VALUES (?, ?, ?) ON CONFLICT(type, year) DO UPDATE SET last = excluded.last").run(type, year, n);
  return `${prefix}-${year}-${String(n).padStart(3, "0")}`;
};

const clientRow = (c) =>
  c && { id: c.id, name: c.name, company: c.company, email: c.email, phone: c.phone, address: c.address, notes: c.notes, archived: !!c.archived, createdAt: c.created_at, updatedAt: c.updated_at };

const paidOf = (db, docId) => Number(/** @type {any} */ (db.prepare("SELECT COALESCE(SUM(amount), 0) AS s FROM payments WHERE document_id = ?").get(docId)).s);

const summary = (db, d, today = todayDhaka()) => {
  const paid = d.type === "invoice" ? (d.paid ?? paidOf(db, d.id)) : 0;
  return {
    id: d.id,
    type: d.type,
    number: d.number,
    status: d.status,
    displayStatus: displayStatus({ type: d.type, status: d.status, dueDate: d.due_date, total: d.total, paid }, today),
    subject: d.subject,
    issueDate: d.issue_date,
    dueDate: d.due_date,
    total: d.total,
    paid,
    balance: d.type === "invoice" ? Math.max(0, d.total - paid) : 0,
    client: { id: d.client_id, name: d.client_name, company: d.client_company },
    updatedAt: d.updated_at,
  };
};

const loadDoc = (db, docId) => {
  const d = /** @type {any} */ (
    db.prepare("SELECT d.*, c.name AS client_name, c.company AS client_company FROM documents d JOIN clients c ON c.id = d.client_id WHERE d.id = ?").get(docId)
  );
  if (!d) throw new HttpError(404, "Document not found.");
  return d;
};

const fullDoc = (db, docId) => {
  const d = loadDoc(db, docId);
  const items = /** @type {any[]} */ (db.prepare("SELECT * FROM document_items WHERE document_id = ? ORDER BY position").all(docId)).map((i) => ({
    id: i.id,
    title: i.title,
    description: i.description,
    qty: i.qty_milli / 1000,
    unitPrice: i.unit_price,
    amount: i.amount,
  }));
  const payments = /** @type {any[]} */ (
    db.prepare("SELECT p.*, u.name AS by_name FROM payments p LEFT JOIN users u ON u.id = p.created_by WHERE document_id = ? ORDER BY date, id").all(docId)
  ).map((p) => ({ id: p.id, date: p.date, amount: p.amount, method: p.method, reference: p.reference, note: p.note, by: p.by_name ?? null, createdAt: p.created_at }));
  const client = clientRow(db.prepare("SELECT * FROM clients WHERE id = ?").get(d.client_id));
  const source = d.source_id ? /** @type {any} */ (db.prepare("SELECT id, number, type FROM documents WHERE id = ?").get(d.source_id)) : null;
  const derived = /** @type {any} */ (db.prepare("SELECT id, number, type FROM documents WHERE source_id = ?").get(docId)) ?? null;
  const creator = d.created_by ? /** @type {any} */ (db.prepare("SELECT name FROM users WHERE id = ?").get(d.created_by)) : null;
  const paid = payments.reduce((a, p) => a + p.amount, 0);
  return {
    ...summary(db, { ...d, paid }),
    client,
    discountType: d.discount_type,
    discountValue: d.discount_value,
    taxRate: d.tax_rate,
    subtotal: d.subtotal,
    discountTotal: d.discount_total,
    taxTotal: d.tax_total,
    notes: d.notes,
    terms: d.terms,
    items,
    payments,
    source,
    derived,
    createdBy: creator?.name ?? null,
    createdAt: d.created_at,
  };
};

const editable = (db, d) => {
  if (d.type === "quotation") return d.status !== "converted";
  if (d.status === "void") return false;
  return paidOf(db, d.id) === 0;
};

/* ------------------------------------------------------------------ document input */

const parseDocInput = (db, body, type) => {
  const b = body ?? {};
  const clientId = id(b.clientId, "clientId");
  const client = /** @type {any} */ (db.prepare("SELECT id, archived FROM clients WHERE id = ?").get(clientId));
  if (!client) fail("clientId", "Choose a client.");
  const issueDate = date(b.issueDate, "issueDate");
  const dueDate = date(b.dueDate, "dueDate", false);
  if (dueDate && dueDate < issueDate) fail("dueDate", type === "quotation" ? "Valid-until must be on or after the issue date." : "Due date must be on or after the issue date.");
  const discountType = oneOf(b.discountType ?? "percent", "discountType", ["percent", "fixed"]);
  const discountValue = int(b.discountValue ?? 0, "discountValue", 0, discountType === "percent" ? 10000 : 1e13);
  const taxRate = int(b.taxRate ?? 0, "taxRate", 0, 10000);
  if (!Array.isArray(b.items) || b.items.length === 0) fail("items", "Add at least one line item.");
  if (b.items.length > 200) fail("items", "Use at most 200 line items.");
  const items = b.items.map((it, i) => {
    const title = str(it?.title, `items.${i}.title`, { max: 200, required: true });
    const description = str(it?.description, `items.${i}.description`, { max: 2000, multiline: true });
    const qty = it?.qty;
    if (typeof qty !== "number" || !Number.isFinite(qty) || qty <= 0 || qty > 1e6 || Math.abs(qtyToMilli(qty) - qty * 1000) > 1e-6)
      fail(`items.${i}.qty`, "Quantity must be above 0, with up to 3 decimals.");
    const unitPrice = int(it?.unitPrice, `items.${i}.unitPrice`, 0, 1e13);
    return { title, description, qty, unitPrice };
  });
  const totals = computeTotals({ items, discountType, discountValue, taxRate });
  if (totals.total > Number.MAX_SAFE_INTEGER / 10) fail("items", "Total is too large.");
  return {
    clientId,
    subject: str(b.subject, "subject", { max: 200 }),
    issueDate,
    dueDate,
    discountType,
    discountValue,
    taxRate,
    notes: str(b.notes, "notes", { max: 4000, multiline: true }),
    terms: str(b.terms, "terms", { max: 8000, multiline: true }),
    items,
    totals,
  };
};

const writeItems = (db, docId, items, lines) => {
  db.prepare("DELETE FROM document_items WHERE document_id = ?").run(docId);
  const ins = db.prepare("INSERT INTO document_items (document_id, position, title, description, qty_milli, unit_price, amount) VALUES (?, ?, ?, ?, ?, ?, ?)");
  items.forEach((it, i) => ins.run(docId, i, it.title, it.description, qtyToMilli(it.qty), it.unitPrice, lines[i]));
};

const insertDoc = (db, user, type, input, extra = {}) => {
  const t = now();
  const number = nextNumber(db, type, input.issueDate);
  const r = db
    .prepare(
      `INSERT INTO documents (type, number, client_id, status, subject, issue_date, due_date, discount_type, discount_value, tax_rate,
        subtotal, discount_total, tax_total, total, notes, terms, source_id, created_by, created_at, updated_at)
       VALUES (?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      type,
      number,
      input.clientId,
      input.subject,
      input.issueDate,
      input.dueDate,
      input.discountType,
      input.discountValue,
      input.taxRate,
      input.totals.subtotal,
      input.totals.discount,
      input.totals.tax,
      input.totals.total,
      input.notes,
      input.terms,
      extra.sourceId ?? null,
      user.id,
      t,
      t,
    );
  const docId = Number(r.lastInsertRowid);
  writeItems(db, docId, input.items, input.totals.lines);
  return { docId, number };
};

const addDays = (iso, days) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/* ------------------------------------------------------------------ handlers */

/** @typedef {{ db: import("node:sqlite").DatabaseSync, user: any, body: any, params: Record<string,string>, query: URLSearchParams, auth: any, token?: string }} Ctx */

export const handlers = {
  /* ---------- account */
  me: (/** @type {Ctx} */ { user }) => ({ body: { user } }),

  changePassword: (/** @type {Ctx} */ { db, user, body, auth, token }) => {
    const row = /** @type {any} */ (db.prepare("SELECT password_hash FROM users WHERE id = ?").get(user.id));
    if (!verifyPassword(String(body?.current ?? ""), row.password_hash)) fail("current", "Current password is incorrect.");
    const problem = passwordProblem(body?.next);
    if (problem) fail("next", problem);
    db.prepare("UPDATE users SET password_hash = ?, password_changed_at = ? WHERE id = ?").run(hashPassword(body.next), now(), user.id);
    auth.endSessions(user.id, token);
    audit(db, user, "password.change", "user", user.id);
    return { body: { ok: true } };
  },

  /* ---------- settings */
  getSettings: (/** @type {Ctx} */ { db }) => ({ body: { settings: getSettings(db), paymentMethods: PAYMENT_METHODS } }),

  putSettings: (/** @type {Ctx} */ { db, user, body }) => {
    requireAdmin(user);
    const b = body?.settings ?? {};
    const c = b.company ?? {};
    const p = b.payment ?? {};
    const n = b.numbering ?? {};
    const d = b.defaults ?? {};
    const prefix = (v, f) => {
      const s = str(v, f, { max: 12, required: true }).toUpperCase();
      if (!/^[A-Z0-9][A-Z0-9-]*$/.test(s)) fail(f, "Use letters, digits and dashes.");
      return s;
    };
    const next = {
      company: {
        name: str(c.name, "company.name", { max: 120, required: true }),
        tagline: str(c.tagline, "company.tagline", { max: 160 }),
        address: str(c.address, "company.address", { max: 300, multiline: true }),
        email: email(c.email, "company.email"),
        phone: str(c.phone, "company.phone", { max: 40 }),
        website: str(c.website, "company.website", { max: 120 }),
      },
      payment: {
        bank: str(p.bank, "payment.bank", { max: 600, multiline: true }),
        mobile: str(p.mobile, "payment.mobile", { max: 300, multiline: true }),
        other: str(p.other, "payment.other", { max: 600, multiline: true }),
      },
      numbering: { quotationPrefix: prefix(n.quotationPrefix, "numbering.quotationPrefix"), invoicePrefix: prefix(n.invoicePrefix, "numbering.invoicePrefix") },
      defaults: {
        quotationValidDays: int(d.quotationValidDays, "defaults.quotationValidDays", 1, 365),
        invoiceDueDays: int(d.invoiceDueDays, "defaults.invoiceDueDays", 0, 365),
        taxRate: int(d.taxRate, "defaults.taxRate", 0, 10000),
        quotationTerms: str(d.quotationTerms, "defaults.quotationTerms", { max: 8000, multiline: true }),
        invoiceNotes: str(d.invoiceNotes, "defaults.invoiceNotes", { max: 4000, multiline: true }),
      },
    };
    if (next.numbering.quotationPrefix === next.numbering.invoicePrefix) fail("numbering.invoicePrefix", "Quotation and invoice prefixes must differ.");
    db.prepare("INSERT INTO settings (key, value) VALUES ('main', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(JSON.stringify(next));
    audit(db, user, "settings.update", "settings");
    return { body: { settings: getSettings(db) } };
  },

  /* ---------- clients */
  listClients: (/** @type {Ctx} */ { db, query }) => {
    const q = (query.get("q") ?? "").trim().toLowerCase();
    const archived = query.get("archived") === "1" ? 1 : 0;
    const rows = /** @type {any[]} */ (
      db
        .prepare(
          `SELECT c.*,
             (SELECT COUNT(*) FROM documents d WHERE d.client_id = c.id) AS doc_count,
             (SELECT COALESCE(SUM(d.total),0) FROM documents d WHERE d.client_id = c.id AND d.type='invoice' AND d.status NOT IN ('draft','void')) AS invoiced,
             (SELECT COALESCE(SUM(p.amount),0) FROM payments p JOIN documents d ON d.id = p.document_id WHERE d.client_id = c.id) AS paid
           FROM clients c WHERE c.archived = ? ORDER BY c.name COLLATE NOCASE`,
        )
        .all(archived)
    );
    const list = rows
      .filter((c) => !q || [c.name, c.company, c.email, c.phone].some((v) => String(v).toLowerCase().includes(q)))
      .map((c) => ({ ...clientRow(c), documents: c.doc_count, invoiced: c.invoiced, paid: c.paid, balance: Math.max(0, c.invoiced - c.paid) }));
    return { body: { clients: list } };
  },

  getClient: (/** @type {Ctx} */ { db, params }) => {
    const c = db.prepare("SELECT * FROM clients WHERE id = ?").get(id(params.id));
    if (!c) throw new HttpError(404, "Client not found.");
    const docs = /** @type {any[]} */ (
      db.prepare("SELECT d.*, c.name AS client_name, c.company AS client_company FROM documents d JOIN clients c ON c.id = d.client_id WHERE d.client_id = ? ORDER BY d.issue_date DESC, d.id DESC").all(id(params.id))
    );
    const today = todayDhaka();
    return { body: { client: clientRow(c), documents: docs.map((d) => summary(db, d, today)) } };
  },

  createClient: (/** @type {Ctx} */ { db, user, body }) => {
    const v = clientInput(body);
    const t = now();
    const r = db.prepare("INSERT INTO clients (name, company, email, phone, address, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(v.name, v.company, v.email, v.phone, v.address, v.notes, t, t);
    audit(db, user, "client.create", "client", Number(r.lastInsertRowid), v.name);
    return { status: 201, body: { client: clientRow(db.prepare("SELECT * FROM clients WHERE id = ?").get(r.lastInsertRowid)) } };
  },

  updateClient: (/** @type {Ctx} */ { db, user, body, params }) => {
    const cid = id(params.id);
    if (!db.prepare("SELECT 1 FROM clients WHERE id = ?").get(cid)) throw new HttpError(404, "Client not found.");
    const v = clientInput(body);
    const archived = body?.archived === true ? 1 : 0;
    db.prepare("UPDATE clients SET name=?, company=?, email=?, phone=?, address=?, notes=?, archived=?, updated_at=? WHERE id=?").run(v.name, v.company, v.email, v.phone, v.address, v.notes, archived, now(), cid);
    audit(db, user, archived ? "client.archive" : "client.update", "client", cid, v.name);
    return { body: { client: clientRow(db.prepare("SELECT * FROM clients WHERE id = ?").get(cid)) } };
  },

  deleteClient: (/** @type {Ctx} */ { db, user, params }) => {
    const cid = id(params.id);
    const c = /** @type {any} */ (db.prepare("SELECT * FROM clients WHERE id = ?").get(cid));
    if (!c) throw new HttpError(404, "Client not found.");
    if (db.prepare("SELECT 1 FROM documents WHERE client_id = ? LIMIT 1").get(cid)) throw new HttpError(409, "This client has quotations or invoices. Archive the client instead.");
    db.prepare("DELETE FROM clients WHERE id = ?").run(cid);
    audit(db, user, "client.delete", "client", cid, c.name);
    return { body: { ok: true } };
  },

  /* ---------- documents */
  listDocuments: (/** @type {Ctx} */ { db, query }) => {
    const type = oneOf(query.get("type") ?? "invoice", "type", ["quotation", "invoice"]);
    const q = (query.get("q") ?? "").trim().toLowerCase();
    const status = query.get("status") ?? "";
    const clientId = query.get("clientId");
    const page = Math.max(1, Number.parseInt(query.get("page") ?? "1", 10) || 1);
    const pageSize = Math.min(100, Math.max(5, Number.parseInt(query.get("pageSize") ?? "20", 10) || 20));
    const sort = query.get("sort") ?? "issue_desc";
    const rows = /** @type {any[]} */ (
      db
        .prepare(
          `SELECT d.*, c.name AS client_name, c.company AS client_company,
             (SELECT COALESCE(SUM(amount),0) FROM payments p WHERE p.document_id = d.id) AS paid
           FROM documents d JOIN clients c ON c.id = d.client_id
           WHERE d.type = ? ${clientId ? "AND d.client_id = ?" : ""}`,
        )
        .all(...(clientId ? [type, id(clientId, "clientId")] : [type]))
    );
    const today = todayDhaka();
    let list = rows.map((d) => summary(db, d, today));
    const counts = list.reduce((acc, d) => ((acc[d.displayStatus] = (acc[d.displayStatus] ?? 0) + 1), acc), /** @type {Record<string, number>} */ ({}));
    if (status) list = list.filter((d) => d.displayStatus === status);
    if (q) list = list.filter((d) => [d.number, d.subject, d.client.name, d.client.company].some((v) => String(v ?? "").toLowerCase().includes(q)));
    const sorters = {
      issue_desc: (a, b) => b.issueDate.localeCompare(a.issueDate) || b.id - a.id,
      issue_asc: (a, b) => a.issueDate.localeCompare(b.issueDate) || a.id - b.id,
      total_desc: (a, b) => b.total - a.total,
      total_asc: (a, b) => a.total - b.total,
      due_asc: (a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"),
      client_asc: (a, b) => a.client.name.localeCompare(b.client.name),
    };
    list.sort(sorters[sort] ?? sorters.issue_desc);
    const total = list.length;
    const sum = list.reduce((a, d) => a + d.total, 0);
    const balance = list.reduce((a, d) => a + d.balance, 0);
    return { body: { documents: list.slice((page - 1) * pageSize, page * pageSize), total, page, pageSize, counts, sum, balance } };
  },

  getDocument: (/** @type {Ctx} */ { db, params }) => {
    const d = fullDoc(db, id(params.id));
    return { body: { document: { ...d, editable: editable(db, loadDoc(db, d.id)) }, settings: getSettings(db) } };
  },

  createDocument: (/** @type {Ctx} */ { db, user, body }) => {
    const type = oneOf(body?.type, "type", ["quotation", "invoice"]);
    const input = parseDocInput(db, body, type);
    const { docId, number } = tx(db, () => insertDoc(db, user, type, input));
    audit(db, user, `${type}.create`, "document", docId, number);
    return { status: 201, body: { document: fullDoc(db, docId) } };
  },

  updateDocument: (/** @type {Ctx} */ { db, user, body, params }) => {
    const docId = id(params.id);
    const d = loadDoc(db, docId);
    if (!editable(db, d)) throw new HttpError(409, d.type === "invoice" ? "Invoices with payments, or void invoices, can't be edited." : "Converted quotations can't be edited.");
    const input = parseDocInput(db, body, d.type);
    tx(db, () => {
      db.prepare(
        `UPDATE documents SET client_id=?, subject=?, issue_date=?, due_date=?, discount_type=?, discount_value=?, tax_rate=?,
           subtotal=?, discount_total=?, tax_total=?, total=?, notes=?, terms=?, updated_at=? WHERE id=?`,
      ).run(
        input.clientId,
        input.subject,
        input.issueDate,
        input.dueDate,
        input.discountType,
        input.discountValue,
        input.taxRate,
        input.totals.subtotal,
        input.totals.discount,
        input.totals.tax,
        input.totals.total,
        input.notes,
        input.terms,
        now(),
        docId,
      );
      writeItems(db, docId, input.items, input.totals.lines);
    });
    audit(db, user, `${d.type}.update`, "document", docId, d.number);
    return { body: { document: fullDoc(db, docId) } };
  },

  deleteDocument: (/** @type {Ctx} */ { db, user, params }) => {
    const docId = id(params.id);
    const d = loadDoc(db, docId);
    if (d.status !== "draft") throw new HttpError(409, d.type === "invoice" ? "Only drafts can be deleted. Void a sent invoice instead." : "Only draft quotations can be deleted.");
    tx(db, () => {
      db.prepare("UPDATE documents SET source_id = NULL WHERE source_id = ?").run(docId);
      // a deleted draft invoice frees the quotation it came from
      if (d.source_id) db.prepare("UPDATE documents SET status = 'accepted', updated_at = ? WHERE id = ? AND status = 'converted'").run(now(), d.source_id);
      db.prepare("DELETE FROM documents WHERE id = ?").run(docId);
    });
    audit(db, user, `${d.type}.delete`, "document", docId, d.number);
    return { body: { ok: true } };
  },

  setStatus: (/** @type {Ctx} */ { db, user, body, params }) => {
    const docId = id(params.id);
    const d = loadDoc(db, docId);
    const next = oneOf(body?.status, "status", d.type === "quotation" ? QUOTATION_STATUSES : INVOICE_STATUSES);
    if (d.type === "quotation" && d.status === "converted") throw new HttpError(409, "This quotation was converted to an invoice.");
    if (d.type === "invoice") {
      if (d.status === "void") throw new HttpError(409, "A void invoice can't be changed.");
      if (paidOf(db, docId) > 0 && next !== "sent") throw new HttpError(409, "Remove the payments before changing this invoice's status.");
    }
    db.prepare("UPDATE documents SET status = ?, updated_at = ? WHERE id = ?").run(next, now(), docId);
    audit(db, user, `${d.type}.status`, "document", docId, `${d.number}: ${d.status} → ${next}`);
    return { body: { document: fullDoc(db, docId) } };
  },

  convertToInvoice: (/** @type {Ctx} */ { db, user, params }) => {
    const docId = id(params.id);
    const q = loadDoc(db, docId);
    if (q.type !== "quotation") throw new HttpError(400, "Only quotations can be converted.");
    if (q.status === "converted") throw new HttpError(409, "This quotation was already converted.");
    const s = getSettings(db);
    const full = fullDoc(db, docId);
    const issueDate = todayDhaka();
    const input = {
      clientId: q.client_id,
      subject: q.subject,
      issueDate,
      dueDate: addDays(issueDate, s.defaults.invoiceDueDays),
      discountType: q.discount_type,
      discountValue: q.discount_value,
      taxRate: q.tax_rate,
      notes: s.defaults.invoiceNotes,
      terms: "",
      items: full.items.map((i) => ({ title: i.title, description: i.description, qty: i.qty, unitPrice: i.unitPrice })),
    };
    const totals = computeTotals(input);
    const created = tx(db, () => {
      const r = insertDoc(db, user, "invoice", { ...input, totals }, { sourceId: docId });
      db.prepare("UPDATE documents SET status = 'converted', updated_at = ? WHERE id = ?").run(now(), docId);
      return r;
    });
    audit(db, user, "quotation.convert", "document", docId, `${q.number} → ${created.number}`);
    return { status: 201, body: { document: fullDoc(db, created.docId) } };
  },

  duplicateDocument: (/** @type {Ctx} */ { db, user, params }) => {
    const docId = id(params.id);
    const src = fullDoc(db, docId);
    const s = getSettings(db);
    const issueDate = todayDhaka();
    const input = {
      clientId: src.client.id,
      subject: src.subject,
      issueDate,
      dueDate: addDays(issueDate, src.type === "quotation" ? s.defaults.quotationValidDays : s.defaults.invoiceDueDays),
      discountType: src.discountType,
      discountValue: src.discountValue,
      taxRate: src.taxRate,
      notes: src.notes,
      terms: src.terms,
      items: src.items.map((i) => ({ title: i.title, description: i.description, qty: i.qty, unitPrice: i.unitPrice })),
    };
    const { docId: newId, number } = tx(db, () => insertDoc(db, user, src.type, { ...input, totals: computeTotals(input) }));
    audit(db, user, `${src.type}.duplicate`, "document", newId, `${src.number} → ${number}`);
    return { status: 201, body: { document: fullDoc(db, newId) } };
  },

  addPayment: (/** @type {Ctx} */ { db, user, body, params }) => {
    const docId = id(params.id);
    const d = loadDoc(db, docId);
    if (d.type !== "invoice") throw new HttpError(400, "Payments are recorded on invoices.");
    if (d.status !== "sent") throw new HttpError(409, d.status === "draft" ? "Mark the invoice as sent before recording a payment." : "Payments can't be added to a void invoice.");
    const amount = int(body?.amount, "amount", 1, 1e13);
    const balance = d.total - paidOf(db, docId);
    if (amount > balance) fail("amount", "Payment is more than the balance due.");
    const v = {
      date: date(body?.date, "date"),
      method: oneOf(body?.method, "method", PAYMENT_METHODS),
      reference: str(body?.reference, "reference", { max: 120 }),
      note: str(body?.note, "note", { max: 500, multiline: true }),
    };
    db.prepare("INSERT INTO payments (document_id, date, amount, method, reference, note, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
      docId,
      v.date,
      amount,
      v.method,
      v.reference,
      v.note,
      user.id,
      now(),
    );
    db.prepare("UPDATE documents SET updated_at = ? WHERE id = ?").run(now(), docId);
    audit(db, user, "payment.add", "document", docId, `${d.number}: ${amount}`);
    return { status: 201, body: { document: fullDoc(db, docId) } };
  },

  deletePayment: (/** @type {Ctx} */ { db, user, params }) => {
    const pid = id(params.id);
    const p = /** @type {any} */ (db.prepare("SELECT p.*, d.number FROM payments p JOIN documents d ON d.id = p.document_id WHERE p.id = ?").get(pid));
    if (!p) throw new HttpError(404, "Payment not found.");
    db.prepare("DELETE FROM payments WHERE id = ?").run(pid);
    audit(db, user, "payment.delete", "document", p.document_id, `${p.number}: ${p.amount}`);
    return { body: { document: fullDoc(db, p.document_id) } };
  },

  exportCsv: (/** @type {Ctx} */ ctx) => {
    const { body } = handlers.listDocuments({ ...ctx, query: new URLSearchParams({ ...Object.fromEntries(ctx.query), page: "1", pageSize: "100000" }) });
    const cell = (v) => {
      let s = String(v ?? "");
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // neutralise spreadsheet formulas
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const money = (p) => (p / 100).toFixed(2);
    const header = ["Number", "Status", "Client", "Company", "Subject", "Issue date", "Due / valid until", "Total (BDT)", "Paid (BDT)", "Balance (BDT)"];
    const lines = [header, ...body.documents.map((d) => [d.number, d.displayStatus, d.client.name, d.client.company, d.subject, d.issueDate, d.dueDate, money(d.total), money(d.paid), money(d.balance)])];
    return { raw: "\uFEFF" + lines.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n", contentType: "text/csv; charset=utf-8", filename: `${ctx.query.get("type") ?? "invoice"}s.csv` };
  },

  /* ---------- dashboard */
  dashboard: (/** @type {Ctx} */ { db }) => {
    const today = todayDhaka();
    const month = today.slice(0, 7);
    const year = today.slice(0, 4);
    const all = /** @type {any[]} */ (
      db
        .prepare(
          `SELECT d.*, c.name AS client_name, c.company AS client_company,
             (SELECT COALESCE(SUM(amount),0) FROM payments p WHERE p.document_id = d.id) AS paid
           FROM documents d JOIN clients c ON c.id = d.client_id`,
        )
        .all()
    ).map((d) => summary(db, d, today));
    const inv = all.filter((d) => d.type === "invoice");
    const quo = all.filter((d) => d.type === "quotation");
    const open = inv.filter((d) => ["sent", "partial", "overdue"].includes(d.displayStatus));
    const overdue = inv.filter((d) => d.displayStatus === "overdue");
    const payments = /** @type {any[]} */ (db.prepare("SELECT p.*, d.number, d.id AS doc_id, c.name AS client_name FROM payments p JOIN documents d ON d.id = p.document_id JOIN clients c ON c.id = d.client_id ORDER BY p.date DESC, p.id DESC").all());
    const paidThisMonth = payments.filter((p) => p.date.startsWith(month)).reduce((a, p) => a + p.amount, 0);
    const paidThisYear = payments.filter((p) => p.date.startsWith(year)).reduce((a, p) => a + p.amount, 0);
    // last 12 months of collections
    const months = [];
    const base = new Date(`${month}-01T00:00:00Z`);
    for (let i = 11; i >= 0; i--) {
      const d = new Date(base);
      d.setUTCMonth(d.getUTCMonth() - i);
      const key = d.toISOString().slice(0, 7);
      months.push({
        month: key,
        collected: payments.filter((p) => p.date.startsWith(key)).reduce((a, p) => a + p.amount, 0),
        invoiced: inv.filter((x) => x.status !== "draft" && x.status !== "void" && x.issueDate.startsWith(key)).reduce((a, x) => a + x.total, 0),
      });
    }
    const decided = quo.filter((q) => ["accepted", "declined", "converted", "expired"].includes(q.displayStatus));
    const won = decided.filter((q) => q.displayStatus === "accepted" || q.displayStatus === "converted");
    const pending = quo.filter((q) => q.displayStatus === "sent");
    return {
      body: {
        today,
        receivables: { amount: open.reduce((a, d) => a + d.balance, 0), count: open.length },
        overdue: { amount: overdue.reduce((a, d) => a + d.balance, 0), count: overdue.length },
        collected: { month: paidThisMonth, year: paidThisYear },
        quotations: { pendingCount: pending.length, pendingValue: pending.reduce((a, q) => a + q.total, 0), winRate: decided.length ? won.length / decided.length : null, decided: decided.length },
        months,
        overdueList: overdue.sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? "")).slice(0, 6),
        recent: all.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8),
        recentPayments: payments.slice(0, 6).map((p) => ({ id: p.id, date: p.date, amount: p.amount, method: p.method, number: p.number, documentId: p.doc_id, client: p.client_name })),
        clients: Number(/** @type {any} */ (db.prepare("SELECT COUNT(*) AS n FROM clients WHERE archived = 0").get()).n),
      },
    };
  },

  /* ---------- users (admin) */
  listUsers: (/** @type {Ctx} */ { db, user }) => {
    requireAdmin(user);
    return { body: { users: /** @type {any[]} */ (db.prepare("SELECT * FROM users ORDER BY created_at").all()).map(publicUser) } };
  },

  createUser: (/** @type {Ctx} */ { db, user, body }) => {
    requireAdmin(user);
    const v = {
      name: str(body?.name, "name", { max: 80, required: true }),
      email: email(body?.email, "email", true),
      role: oneOf(body?.role, "role", ["admin", "staff"]),
    };
    const problem = passwordProblem(body?.password);
    if (problem) fail("password", problem);
    if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(v.email)) fail("email", "A user with this email already exists.");
    const t = now();
    const r = db.prepare("INSERT INTO users (email, name, role, password_hash, password_changed_at, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(v.email, v.name, v.role, hashPassword(body.password), t, t);
    audit(db, user, "user.create", "user", Number(r.lastInsertRowid), `${v.email} (${v.role})`);
    return { status: 201, body: { user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(r.lastInsertRowid)) } };
  },

  updateUser: (/** @type {Ctx} */ { db, user, body, params, auth }) => {
    requireAdmin(user);
    const uid = id(params.id);
    const u = /** @type {any} */ (db.prepare("SELECT * FROM users WHERE id = ?").get(uid));
    if (!u) throw new HttpError(404, "User not found.");
    const v = {
      name: str(body?.name ?? u.name, "name", { max: 80, required: true }),
      role: oneOf(body?.role ?? u.role, "role", ["admin", "staff"]),
      active: body?.active === undefined ? !!u.active : body.active === true,
    };
    if (uid === user.id && (v.role !== "admin" || !v.active)) throw new HttpError(409, "You can't remove your own admin access or deactivate yourself.");
    const otherAdmins = Number(/** @type {any} */ (db.prepare("SELECT COUNT(*) AS n FROM users WHERE role='admin' AND active=1 AND id != ?").get(uid)).n);
    if (u.role === "admin" && (v.role !== "admin" || !v.active) && otherAdmins === 0) throw new HttpError(409, "At least one active administrator is required.");
    tx(db, () => {
      db.prepare("UPDATE users SET name = ?, role = ?, active = ? WHERE id = ?").run(v.name, v.role, v.active ? 1 : 0, uid);
      if (body?.password) {
        const problem = passwordProblem(body.password);
        if (problem) fail("password", problem);
        db.prepare("UPDATE users SET password_hash = ?, password_changed_at = ?, failed_attempts = 0, locked_until = NULL WHERE id = ?").run(hashPassword(body.password), now(), uid);
      }
    });
    if (!v.active || body?.password) auth.endSessions(uid);
    audit(db, user, "user.update", "user", uid, `${u.email}: ${v.role}${v.active ? "" : ", deactivated"}${body?.password ? ", password reset" : ""}`);
    return { body: { user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(uid)) } };
  },

  listAudit: (/** @type {Ctx} */ { db, user, query }) => {
    requireAdmin(user);
    const limit = Math.min(500, Math.max(10, Number.parseInt(query.get("limit") ?? "100", 10) || 100));
    const rows = /** @type {any[]} */ (db.prepare("SELECT a.*, u.name AS user_name FROM audit_log a LEFT JOIN users u ON u.id = a.user_id ORDER BY a.id DESC LIMIT ?").all(limit));
    return { body: { entries: rows.map((r) => ({ id: r.id, at: r.at, user: r.user_name ?? "System", action: r.action, entity: r.entity, entityId: r.entity_id, detail: r.detail })) } };
  },
};

const clientInput = (b) => ({
  name: str(b?.name, "name", { max: 120, required: true }),
  company: str(b?.company, "company", { max: 160 }),
  email: email(b?.email, "email"),
  phone: str(b?.phone, "phone", { max: 40 }),
  address: str(b?.address, "address", { max: 400, multiline: true }),
  notes: str(b?.notes, "notes", { max: 2000, multiline: true }),
});

export { getSettings, audit };
