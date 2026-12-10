const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

const format = (h: string) => `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;

export const uuidV4 = () => {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  return format(hex(b));
};

/** RFC 9562 UUIDv7: 48-bit Unix ms timestamp + random. Monotonic within a batch. */
let lastMs = 0;
let seq = 0;
export const uuidV7 = (now = Date.now()) => {
  const b = crypto.getRandomValues(new Uint8Array(16));
  if (now <= lastMs) {
    seq = (seq + 1) & 0xfff;
    if (seq === 0) lastMs += 1;
    now = lastMs;
  } else {
    lastMs = now;
    seq = b[7] | ((b[6] & 0x0f) << 8);
  }
  const ms = BigInt(now);
  for (let i = 0; i < 6; i++) b[i] = Number((ms >> BigInt(8 * (5 - i))) & 0xffn);
  b[6] = 0x70 | ((seq >> 8) & 0x0f);
  b[7] = seq & 0xff;
  b[8] = (b[8] & 0x3f) | 0x80;
  return format(hex(b));
};

export interface UuidInfo {
  valid: boolean;
  version?: number;
  variant?: string;
  timestamp?: Date;
  note?: string;
}

export const inspectUuid = (input: string): UuidInfo => {
  const s = input.trim().replace(/^[{(]|[})]$/g, "").replace(/^urn:uuid:/i, "");
  if (!/^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(s)) return { valid: false };
  const h = s.replace(/-/g, "").toLowerCase();
  if (/^0+$/.test(h)) return { valid: true, version: 0, note: "Nil UUID" };
  if (/^f+$/.test(h)) return { valid: true, version: 15, note: "Max UUID" };
  const version = parseInt(h[12], 16);
  const v = parseInt(h[16], 16);
  const variant = v >> 3 === 0 ? "NCS (reserved)" : v >> 2 === 2 ? "RFC 9562" : v >> 1 === 6 ? "Microsoft (reserved)" : "Future (reserved)";
  const info: UuidInfo = { valid: true, version, variant };
  if (version === 7) info.timestamp = new Date(parseInt(h.slice(0, 12), 16));
  if (version === 1) {
    const t = BigInt(`0x${h.slice(13, 16)}${h.slice(8, 12)}${h.slice(0, 8)}`);
    info.timestamp = new Date(Number((t - 122192928000000000n) / 10000n));
  }
  return info;
};
