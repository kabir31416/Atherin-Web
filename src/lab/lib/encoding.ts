/* ---------------- Base64 (UTF-8 safe) ---------------- */

export const bytesToBase64 = (bytes: Uint8Array) => {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(bin);
};

export const base64ToBytes = (b64: string) => {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

export const toBase64Url = (b64: string) => b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Accepts standard or URL-safe Base64, with or without padding / whitespace. */
export const normalizeBase64 = (input: string) => {
  let s = input.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(s)) throw new Error("Input contains characters that are not valid Base64.");
  const pad = s.length % 4;
  if (pad === 1) throw new Error("Invalid Base64 length.");
  if (pad) s += "=".repeat(4 - pad);
  return s;
};

export const encodeBase64Text = (text: string, urlSafe = false) => {
  const b64 = bytesToBase64(new TextEncoder().encode(text));
  return urlSafe ? toBase64Url(b64) : b64;
};

export const decodeBase64Text = (input: string) => {
  const bytes = base64ToBytes(normalizeBase64(input));
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), binary: false, bytes };
  } catch {
    // Not valid UTF-8 — show a hex dump instead of mojibake
    return { text: hexDump(bytes), binary: true, bytes };
  }
};

export const hexDump = (bytes: Uint8Array, max = 4096) => {
  const lines: string[] = [];
  const n = Math.min(bytes.length, max);
  for (let i = 0; i < n; i += 16) {
    const row = Array.from(bytes.subarray(i, Math.min(i + 16, n)));
    const hex = row.map((b) => b.toString(16).padStart(2, "0")).join(" ");
    const ascii = row.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("");
    lines.push(`${i.toString(16).padStart(8, "0")}  ${hex.padEnd(47)}  ${ascii}`);
  }
  if (bytes.length > max) lines.push(`… ${bytes.length - max} more bytes`);
  return lines.join("\n");
};

/* ---------------- URL ---------------- */

export const urlEncode = (text: string, mode: "component" | "uri") =>
  mode === "component" ? encodeURIComponent(text) : encodeURI(text);

export const urlDecode = (text: string, plusAsSpace = false) => {
  const s = plusAsSpace ? text.replace(/\+/g, " ") : text;
  try {
    return decodeURIComponent(s);
  } catch {
    throw new Error("Malformed percent-encoding (e.g. a lone % or an invalid UTF-8 sequence).");
  }
};

export interface ParsedUrl {
  href: string;
  protocol: string;
  username: string;
  hostname: string;
  port: string;
  pathname: string;
  hash: string;
  params: [string, string][];
}

export const parseUrl = (input: string): ParsedUrl => {
  let u: URL;
  try {
    u = new URL(input.trim());
  } catch {
    throw new Error("Not an absolute URL — include the scheme, e.g. https://example.com/path?x=1");
  }
  return {
    href: u.href,
    protocol: u.protocol,
    username: u.username,
    hostname: u.hostname,
    port: u.port,
    pathname: decodeURIComponentSafe(u.pathname),
    hash: decodeURIComponentSafe(u.hash),
    params: Array.from(u.searchParams.entries()),
  };
};

const decodeURIComponentSafe = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/* ---------------- HTML entities ---------------- */

const named: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  " ": "&nbsp;",
  "©": "&copy;",
  "®": "&reg;",
  "™": "&trade;",
  "€": "&euro;",
  "£": "&pound;",
  "¥": "&yen;",
  "§": "&sect;",
  "°": "&deg;",
  "±": "&plusmn;",
  "×": "&times;",
  "÷": "&divide;",
  "–": "&ndash;",
  "—": "&mdash;",
  "‘": "&lsquo;",
  "’": "&rsquo;",
  "“": "&ldquo;",
  "”": "&rdquo;",
  "…": "&hellip;",
  "•": "&bull;",
  "→": "&rarr;",
  "←": "&larr;",
};

/**
 * minimal — only the 5 characters that are unsafe in HTML text/attributes
 * named   — minimal + common named entities, other non-ASCII as numeric
 * numeric — every non-ASCII (and the 5 unsafe) characters as &#xHEX;
 */
export const encodeEntities = (text: string, mode: "minimal" | "named" | "numeric") => {
  let out = "";
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    const unsafe = ch === "&" || ch === "<" || ch === ">" || ch === '"' || ch === "'";
    if (mode === "minimal") out += unsafe ? named[ch] : ch;
    else if (mode === "named") out += named[ch] ?? (cp > 126 ? `&#${cp};` : ch);
    else out += unsafe || cp > 126 ? `&#x${cp.toString(16).toUpperCase()};` : ch;
  }
  return out;
};

/**
 * Decode all HTML entities (the full HTML5 table) using an inert document:
 * DOMParser documents have no browsing context, so nothing executes or loads.
 */
export const decodeEntities = (text: string) => {
  const doc = new DOMParser().parseFromString("<!doctype html><title></title>", "text/html");
  const ta = doc.createElement("textarea");
  ta.innerHTML = text.replace(/</g, "&lt;"); // keep tags as literal text
  return ta.value;
};
