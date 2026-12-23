import { formatTaka } from "../../shared/panel-calc.mjs";
import type { DocType } from "./types";

export { formatTaka, parseTaka, takaInWords, computeTotals, todayDhaka } from "../../shared/panel-calc.mjs";

export const money = (paisa: number) => formatTaka(paisa);
export const moneyPlain = (paisa: number) => formatTaka(paisa, { symbol: false });

/** paisa → editable "1234.5" text */
export const paisaToInput = (paisa: number) => {
  if (!paisa) return "";
  const w = Math.floor(paisa / 100);
  const f = paisa % 100;
  return f ? `${w}.${String(f).padStart(2, "0").replace(/0$/, "")}` : String(w);
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2027-01-05" → "05 Jan 2027" */
export const fmtDate = (iso?: string | null) => {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
};
export const fmtDateTime = (ms?: number | null) =>
  ms ? new Date(ms).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }) : "—";

export const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export const docLabel = (t: DocType) => (t === "quotation" ? "Quotation" : "Invoice");
export const docPath = (t: DocType) => (t === "quotation" ? "quotations" : "invoices");

export const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  sent: "Sent",
  accepted: "Accepted",
  declined: "Declined",
  converted: "Invoiced",
  expired: "Expired",
  partial: "Partly paid",
  paid: "Paid",
  overdue: "Overdue",
  void: "Void",
};
