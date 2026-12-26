// @ts-check
/**
 * Atherin Panel — document maths, shared by the API (server/panel) and the UI (src/panel).
 * Money is always an integer number of paisa (1 BDT = 100 paisa) so totals never drift.
 * Quantities may have up to 3 decimals (e.g. 1.5 hours); percentages are basis points (1% = 100).
 */

/** @param {number} qty */
export const qtyToMilli = (qty) => Math.round(Number(qty) * 1000);

/**
 * @param {{ qty: number, unitPrice: number }} item  unitPrice in paisa
 * @returns {number} line amount in paisa
 */
export const lineAmount = (item) => Math.round((qtyToMilli(item.qty) * Math.round(item.unitPrice)) / 1000);

/**
 * @param {{
 *   items: { qty: number, unitPrice: number }[],
 *   discountType?: "percent" | "fixed",
 *   discountValue?: number,
 *   taxRate?: number,
 * }} doc  discountValue: basis points for "percent", paisa for "fixed"; taxRate: basis points
 */
export const computeTotals = (doc) => {
  const lines = doc.items.map(lineAmount);
  const subtotal = lines.reduce((a, b) => a + b, 0);
  const dv = Math.max(0, Math.round(doc.discountValue ?? 0));
  const discount =
    doc.discountType === "fixed" ? Math.min(dv, subtotal) : Math.min(subtotal, Math.round((subtotal * Math.min(dv, 10000)) / 10000));
  const taxable = subtotal - discount;
  const tax = Math.round((taxable * Math.max(0, Math.round(doc.taxRate ?? 0))) / 10000);
  return { lines, subtotal, discount, tax, total: taxable + tax };
};

/** "1234567.5" style taka → paisa, or null when not a valid non-negative amount */
export const parseTaka = (/** @type {string | number} */ v) => {
  const s = String(v).replace(/[,\s৳]|tk/gi, "");
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const [w, f = ""] = s.split(".");
  return Number(w) * 100 + Number((f + "00").slice(0, 2));
};

/** paisa → "Tk 1,23,456.50" (South Asian digit grouping; "Tk" renders in every font, unlike ৳) */
export const formatTaka = (/** @type {number} */ paisa, { symbol = true } = {}) => {
  const neg = paisa < 0;
  const abs = Math.abs(Math.round(paisa));
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, "0");
  const s = String(whole);
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  const grouped = rest ? `${rest},${last3}` : last3;
  return `${neg ? "−" : ""}${symbol ? "Tk " : ""}${grouped}.${frac}`;
};

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const below100 = (/** @type {number} */ n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));
const below1000 = (/** @type {number} */ n) => {
  const h = Math.floor(n / 100);
  const r = n % 100;
  return [h ? `${ONES[h]} Hundred` : "", r ? below100(r) : ""].filter(Boolean).join(" ");
};
/** Whole number in the South Asian system: crore, lakh, thousand */
const intToWords = (/** @type {number} */ n) => {
  if (n === 0) return "Zero";
  const parts = [];
  const crore = Math.floor(n / 1e7);
  n %= 1e7;
  const lakh = Math.floor(n / 1e5);
  n %= 1e5;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  if (crore) parts.push(`${intToWords(crore)} Crore`);
  if (lakh) parts.push(`${below100(lakh)} Lakh`);
  if (thousand) parts.push(`${below100(thousand)} Thousand`);
  if (n) parts.push(below1000(n));
  return parts.join(" ");
};

/** paisa → "Taka One Lakh Twenty-Five Thousand and Fifty Paisa only" */
export const takaInWords = (/** @type {number} */ paisa) => {
  const abs = Math.abs(Math.round(paisa));
  const whole = Math.floor(abs / 100);
  const p = abs % 100;
  return `Taka ${intToWords(whole)}${p ? ` and ${below100(p)} Paisa` : ""} only`;
};

/** Today's date as YYYY-MM-DD in Bangladesh time (UTC+6), where Atherin works */
export const todayDhaka = (now = new Date()) => new Date(now.getTime() + 6 * 3600 * 1000).toISOString().slice(0, 10);

/**
 * The status a person sees. Stored statuses are the ones a person sets; overdue,
 * expired, partial and paid are derived from dates and payments.
 * @param {{ type: "quotation" | "invoice", status: string, dueDate?: string | null, total: number, paid?: number }} doc
 */
export const displayStatus = (doc, today = todayDhaka()) => {
  if (doc.type === "quotation") {
    if (doc.status === "sent" && doc.dueDate && doc.dueDate < today) return "expired";
    return doc.status;
  }
  if (doc.status === "draft" || doc.status === "void") return doc.status;
  const paid = doc.paid ?? 0;
  if (doc.total > 0 && paid >= doc.total) return "paid";
  if (doc.dueDate && doc.dueDate < today) return "overdue";
  if (paid > 0) return "partial";
  return "sent";
};
