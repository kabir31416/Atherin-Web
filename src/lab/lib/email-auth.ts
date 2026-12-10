/* SPF (RFC 7208), DMARC (RFC 7489) and DKIM (RFC 6376) record analysis. */

export interface Finding {
  level: "pass" | "warn" | "error" | "info";
  message: string;
}

/* ---------- SPF ---------- */

export interface SpfTerm {
  qualifier: "+" | "-" | "~" | "?";
  mechanism: string;
  value?: string;
}

export interface SpfRecord {
  raw: string;
  terms: SpfTerm[];
  redirect?: string;
  findings: Finding[];
}

const LOOKUP_MECHS = ["include", "a", "mx", "ptr", "exists"];

export const pickSpf = (txt: string[]) => txt.filter((t) => /^v=spf1(\s|$)/i.test(t.trim()));

export const parseSpf = (raw: string): SpfRecord => {
  const findings: Finding[] = [];
  const terms: SpfTerm[] = [];
  let redirect: string | undefined;
  const tokens = raw.trim().split(/\s+/).slice(1);
  for (const tok of tokens) {
    const mod = /^(redirect|exp)=(.+)$/i.exec(tok);
    if (mod) {
      if (mod[1].toLowerCase() === "redirect") redirect = mod[2];
      continue;
    }
    const m = /^([+\-~?]?)(all|include|a|mx|ptr|ip4|ip6|exists)(?:[:/](.*))?$/i.exec(tok);
    if (!m) {
      findings.push({ level: "error", message: `Unknown term "${tok}".` });
      continue;
    }
    terms.push({ qualifier: (m[1] || "+") as SpfTerm["qualifier"], mechanism: m[2].toLowerCase(), value: m[3] });
  }
  const all = terms.find((t) => t.mechanism === "all");
  if (!all && !redirect) findings.push({ level: "warn", message: "No \"all\" mechanism — unmatched senders get a neutral result." });
  else if (all) {
    const q = all.qualifier;
    if (q === "+") findings.push({ level: "error", message: "\"+all\" authorises every server on the internet." });
    else if (q === "?") findings.push({ level: "warn", message: "\"?all\" is neutral — provides no protection." });
    else if (q === "~") findings.push({ level: "pass", message: "\"~all\" soft-fails unlisted senders (pair with DMARC enforcement)." });
    else findings.push({ level: "pass", message: "\"-all\" hard-fails unlisted senders." });
    if (terms.indexOf(all) !== terms.length - 1) findings.push({ level: "warn", message: "Terms after \"all\" are never evaluated." });
  }
  if (terms.some((t) => t.mechanism === "ptr")) findings.push({ level: "warn", message: "\"ptr\" is deprecated (RFC 7208 §5.5)." });
  if (raw.length > 450) findings.push({ level: "info", message: "Long record — keep each TXT string ≤255 chars and the response under 512 bytes if possible." });
  return { raw, terms, redirect, findings };
};

export const countLookups = (rec: SpfRecord) => rec.terms.filter((t) => LOOKUP_MECHS.includes(t.mechanism)).length + (rec.redirect ? 1 : 0);

/* ---------- DMARC ---------- */

export interface DmarcRecord {
  raw: string;
  tags: Record<string, string>;
  findings: Finding[];
}

export const parseDmarc = (raw: string): DmarcRecord => {
  const findings: Finding[] = [];
  const tags: Record<string, string> = {};
  raw.split(";").forEach((part) => {
    const [k, ...v] = part.split("=");
    if (k.trim()) tags[k.trim().toLowerCase()] = v.join("=").trim();
  });
  if (tags.v !== "DMARC1") findings.push({ level: "error", message: "Record must start with v=DMARC1." });
  const p = tags.p?.toLowerCase();
  if (!p) findings.push({ level: "error", message: "Missing required p= policy." });
  else if (p === "none") findings.push({ level: "warn", message: "p=none only monitors; spoofed mail is still delivered." });
  else if (p === "quarantine") findings.push({ level: "pass", message: "p=quarantine sends failing mail to spam." });
  else if (p === "reject") findings.push({ level: "pass", message: "p=reject blocks failing mail." });
  else findings.push({ level: "error", message: `Invalid policy p=${tags.p}.` });
  if (tags.pct && tags.pct !== "100") findings.push({ level: "info", message: `Policy applies to ${tags.pct}% of failing mail.` });
  if (!tags.rua) findings.push({ level: "info", message: "No rua= — you won't receive aggregate reports." });
  if (tags.sp) findings.push({ level: "info", message: `Subdomain policy sp=${tags.sp}.` });
  for (const k of ["rua", "ruf"]) {
    if (tags[k] && !tags[k].split(",").every((u) => /^mailto:[^\s@]+@[^\s@]+$/i.test(u.trim().replace(/!\d+[kmgt]?$/i, ""))))
      findings.push({ level: "warn", message: `${k}= should be a list of mailto: URIs.` });
  }
  return { raw, tags, findings };
};

/* ---------- DKIM ---------- */

export interface DkimRecord {
  raw: string;
  tags: Record<string, string>;
  keyType: string;
  keyBits?: number;
  findings: Finding[];
}

/** Estimate RSA modulus size from an SPKI DER (base64) — reads the BIT STRING / INTEGER lengths. */
export const rsaBitsFromSpki = (b64: string): number | undefined => {
  try {
    const bin = atob(b64.replace(/\s+/g, ""));
    const d = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    let i = 0;
    const len = () => {
      let l = d[i++];
      if (l & 0x80) {
        const n = l & 0x7f;
        l = 0;
        for (let k = 0; k < n; k++) l = (l << 8) | d[i++];
      }
      return l;
    };
    const expect = (tag: number) => {
      if (d[i++] !== tag) throw new Error("bad DER");
      return len();
    };
    expect(0x30); // SPKI SEQUENCE
    const algLen = expect(0x30); // AlgorithmIdentifier
    i += algLen; // (separate statement: `i += f()` would read i before f advances it)
    expect(0x03); // BIT STRING
    i++; // unused bits
    expect(0x30); // RSAPublicKey SEQUENCE
    let n = expect(0x02); // modulus INTEGER
    if (d[i] === 0) {
      n--;
      i++;
    }
    return n * 8;
  } catch {
    return undefined;
  }
};

export const parseDkim = (raw: string): DkimRecord => {
  const findings: Finding[] = [];
  const tags: Record<string, string> = {};
  raw.split(";").forEach((part) => {
    const [k, ...v] = part.split("=");
    if (k.trim()) tags[k.trim().toLowerCase()] = v.join("=").replace(/\s+/g, "");
  });
  const keyType = (tags.k || "rsa").toLowerCase();
  let keyBits: number | undefined;
  if (tags.v && tags.v !== "DKIM1") findings.push({ level: "error", message: "v= must be DKIM1." });
  if (!("p" in tags)) findings.push({ level: "error", message: "Missing p= public key." });
  else if (!tags.p) findings.push({ level: "warn", message: "Empty p= — this key has been revoked." });
  else if (keyType === "rsa") {
    keyBits = rsaBitsFromSpki(tags.p);
    if (!keyBits) findings.push({ level: "warn", message: "Couldn't parse the RSA public key." });
    else if (keyBits < 1024) findings.push({ level: "error", message: `${keyBits}-bit RSA key is too weak.` });
    else if (keyBits < 2048) findings.push({ level: "warn", message: `${keyBits}-bit RSA key; 2048-bit is recommended.` });
    else findings.push({ level: "pass", message: `${keyBits}-bit RSA key.` });
  } else if (keyType === "ed25519") findings.push({ level: "pass", message: "Ed25519 key." });
  if (tags.t?.split(":").includes("y")) findings.push({ level: "info", message: "t=y — domain is in DKIM testing mode." });
  return { raw, tags, keyType, keyBits, findings };
};
