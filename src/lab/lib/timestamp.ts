export type Unit = "s" | "ms" | "us" | "ns";

export interface ParsedTime {
  /** Epoch milliseconds (may be fractional for µs/ns input) */
  ms: number;
  detected: Unit | "date";
}

/** Detect the unit of a numeric epoch by magnitude (sensible for years ~1970–2286). */
export const detectUnit = (digits: string): Unit => {
  const n = digits.replace(/^-/, "").length;
  if (n <= 11) return "s";
  if (n <= 14) return "ms";
  if (n <= 17) return "us";
  return "ns";
};

export const parseTimeInput = (input: string, unit: Unit | "auto"): ParsedTime => {
  const s = input.trim();
  if (!s) throw new Error("Enter a Unix timestamp or a date.");
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    const u = unit === "auto" ? detectUnit(s.split(".")[0]) : unit;
    const n = Number(s);
    const ms = u === "s" ? n * 1000 : u === "ms" ? n : u === "us" ? n / 1000 : n / 1e6;
    if (!Number.isFinite(ms) || Math.abs(ms) > 8.64e15) throw new Error("Timestamp is outside the representable date range.");
    return { ms, detected: u };
  }
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new Error("Couldn't parse that date. Try ISO 8601, e.g. 2026-01-31T14:30:00Z.");
  return { ms: d.getTime(), detected: "date" };
};

const rtf = typeof Intl !== "undefined" ? new Intl.RelativeTimeFormat("en", { numeric: "auto" }) : null;

export const relative = (ms: number, now = Date.now()) => {
  const diff = (ms - now) / 1000;
  const abs = Math.abs(diff);
  const table: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [3600, "minute"],
    [86400, "hour"],
    [604800, "day"],
    [2629800, "week"],
    [31557600, "month"],
    [Infinity, "year"],
  ];
  const divisors: Record<string, number> = { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2629800, year: 31557600 };
  const [, unitName] = table.find(([limit]) => abs < limit)!;
  return rtf ? rtf.format(Math.round(diff / divisors[unitName]), unitName) : `${Math.round(diff)} s`;
};

export const formatInZone = (ms: number, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "shortOffset",
  }).format(new Date(ms));

export const isoWeek = (ms: number) => {
  const d = new Date(ms);
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - y.getTime()) / 86400000 + 1) / 7);
};
