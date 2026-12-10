/* IPv4 + IPv6 CIDR maths, using BigInt for both so one code path covers them. */

export interface SubnetInfo {
  version: 4 | 6;
  input: string;
  cidr: string;
  prefix: number;
  network: string;
  broadcast?: string;
  firstHost: string;
  lastHost: string;
  netmask?: string;
  wildcard?: string;
  totalAddresses: bigint;
  usableHosts: bigint;
  ipClass?: string;
  scope: string;
  binaryMask?: string;
}

export const parseIPv4 = (s: string): bigint => {
  const parts = s.split(".");
  if (parts.length !== 4) throw new Error(`"${s}" is not a valid IPv4 address.`);
  return parts.reduce((acc, p) => {
    if (!/^\d{1,3}$/.test(p) || Number(p) > 255 || (p.length > 1 && p[0] === "0"))
      throw new Error(`"${s}" is not a valid IPv4 address.`);
    return (acc << 8n) | BigInt(p);
  }, 0n);
};

export const formatIPv4 = (n: bigint) => [24n, 16n, 8n, 0n].map((s) => ((n >> s) & 255n).toString()).join(".");

export const parseIPv6 = (input: string): bigint => {
  let s = input.toLowerCase();
  const bad = () => new Error(`"${input}" is not a valid IPv6 address.`);
  if (s.includes("%")) s = s.slice(0, s.indexOf("%")); // zone id
  // Embedded IPv4 tail (e.g. ::ffff:192.0.2.1)
  const v4 = /(\d+\.\d+\.\d+\.\d+)$/.exec(s);
  if (v4) {
    const n = parseIPv4(v4[1]);
    s = s.slice(0, -v4[1].length) + `${(n >> 16n).toString(16)}:${(n & 0xffffn).toString(16)}`;
  }
  const halves = s.split("::");
  if (halves.length > 2) throw bad();
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - head.length - tail.length;
  if (halves.length === 1 ? missing !== 0 : missing < 1) throw bad();
  const groups = [...head, ...Array(halves.length === 2 ? missing : 0).fill("0"), ...tail];
  return groups.reduce((acc, g) => {
    if (!/^[0-9a-f]{1,4}$/.test(g)) throw bad();
    return (acc << 16n) | BigInt(parseInt(g, 16));
  }, 0n);
};

/** RFC 5952 canonical text form. */
export const formatIPv6 = (n: bigint) => {
  const groups = Array.from({ length: 8 }, (_, i) => Number((n >> BigInt(16 * (7 - i))) & 0xffffn));
  let best = { start: -1, len: 0 };
  for (let i = 0; i < 8; ) {
    if (groups[i] !== 0) {
      i++;
      continue;
    }
    let j = i;
    while (j < 8 && groups[j] === 0) j++;
    if (j - i > best.len && j - i > 1) best = { start: i, len: j - i };
    i = j;
  }
  const hex = groups.map((g) => g.toString(16));
  if (best.start < 0) return hex.join(":");
  return `${hex.slice(0, best.start).join(":")}::${hex.slice(best.start + best.len).join(":")}`;
};

const ipv4Scope = (n: bigint) => {
  const in4 = (net: string, p: number) => n >> BigInt(32 - p) === parseIPv4(net) >> BigInt(32 - p);
  if (in4("10.0.0.0", 8) || in4("172.16.0.0", 12) || in4("192.168.0.0", 16)) return "Private (RFC 1918)";
  if (in4("127.0.0.0", 8)) return "Loopback";
  if (in4("169.254.0.0", 16)) return "Link-local";
  if (in4("100.64.0.0", 10)) return "Carrier-grade NAT (RFC 6598)";
  if (in4("192.0.2.0", 24) || in4("198.51.100.0", 24) || in4("203.0.113.0", 24)) return "Documentation (TEST-NET)";
  if (in4("198.18.0.0", 15)) return "Benchmarking";
  if (in4("224.0.0.0", 4)) return "Multicast";
  if (in4("240.0.0.0", 4)) return "Reserved";
  if (in4("0.0.0.0", 8)) return "\"This network\"";
  return "Public";
};

const ipv6Scope = (n: bigint) => {
  const top = (bits: number) => n >> BigInt(128 - bits);
  if (n === 0n) return "Unspecified";
  if (n === 1n) return "Loopback";
  if (top(96) === 0xffffn) return "IPv4-mapped";
  if (top(7) === 0x7en) return "Unique local (ULA)";
  if (top(10) === 0x3fan) return "Link-local";
  if (top(8) === 0xffn) return "Multicast";
  if (top(32) === 0x20010db8n) return "Documentation";
  if (top(3) === 1n) return "Global unicast";
  return "Reserved";
};

export const calculateSubnet = (input: string): SubnetInfo => {
  const s = input.trim();
  if (!s) throw new Error("Enter an address in CIDR notation, e.g. 192.168.1.10/24 or 2001:db8::/48.");
  const [addr, prefixStr, extra] = s.split("/");
  if (extra !== undefined) throw new Error("Use a single \"/\" before the prefix length.");
  const v6 = addr.includes(":");
  const bits = v6 ? 128 : 32;
  let prefix: number;
  if (prefixStr === undefined) prefix = bits;
  else if (!v6 && prefixStr.includes(".")) {
    const m = parseIPv4(prefixStr);
    const bin = m.toString(2).padStart(32, "0");
    if (!/^1*0*$/.test(bin)) throw new Error("That netmask isn't contiguous.");
    prefix = bin.indexOf("0") === -1 ? 32 : bin.indexOf("0");
  } else {
    if (!/^\d{1,3}$/.test(prefixStr) || Number(prefixStr) > bits) throw new Error(`Prefix length must be 0–${bits}.`);
    prefix = Number(prefixStr);
  }
  const ip = v6 ? parseIPv6(addr) : parseIPv4(addr);
  const all = (1n << BigInt(bits)) - 1n;
  const mask = prefix === 0 ? 0n : (all << BigInt(bits - prefix)) & all;
  const network = ip & mask;
  const last = network | (~mask & all);
  const total = 1n << BigInt(bits - prefix);
  const fmt = v6 ? formatIPv6 : formatIPv4;

  if (v6) {
    return {
      version: 6,
      input: s,
      cidr: `${fmt(network)}/${prefix}`,
      prefix,
      network: fmt(network),
      firstHost: fmt(network),
      lastHost: fmt(last),
      totalAddresses: total,
      usableHosts: total,
      scope: ipv6Scope(ip),
    };
  }
  // /31 (RFC 3021) and /32 have no network/broadcast reservation
  const p2p = prefix >= 31;
  const first = ip >> 28n;
  const ipClass = first < 8n ? "A" : first < 12n ? "B" : first < 14n ? "C" : first < 15n ? "D (multicast)" : "E (reserved)";
  return {
    version: 4,
    input: s,
    cidr: `${fmt(network)}/${prefix}`,
    prefix,
    network: fmt(network),
    broadcast: p2p ? undefined : fmt(last),
    firstHost: fmt(p2p ? network : network + 1n),
    lastHost: fmt(p2p ? last : last - 1n),
    netmask: fmt(mask),
    wildcard: fmt(~mask & all),
    totalAddresses: total,
    usableHosts: p2p ? total : total - 2n,
    ipClass,
    scope: ipv4Scope(ip),
    binaryMask: mask.toString(2).padStart(32, "0").replace(/(.{8})(?!$)/g, "$1."),
  };
};

/** Split a network into equal subnets of a longer prefix (capped for UI sanity). */
export const splitSubnet = (info: SubnetInfo, newPrefix: number, limit = 256) => {
  const bits = info.version === 6 ? 128 : 32;
  if (newPrefix <= info.prefix || newPrefix > bits) throw new Error(`New prefix must be between /${info.prefix + 1} and /${bits}.`);
  const count = 1n << BigInt(newPrefix - info.prefix);
  const size = 1n << BigInt(bits - newPrefix);
  const base = info.version === 6 ? parseIPv6(info.network) : parseIPv4(info.network);
  const fmt = info.version === 6 ? formatIPv6 : formatIPv4;
  const n = count > BigInt(limit) ? limit : Number(count);
  return {
    count,
    shown: Array.from({ length: n }, (_, i) => `${fmt(base + BigInt(i) * size)}/${newPrefix}`),
  };
};
