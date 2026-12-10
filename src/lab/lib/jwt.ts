import { base64ToBytes, normalizeBase64 } from "./encoding";

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: unknown;
  signature: string;
  signingInput: string;
  claims: ClaimInfo[];
}

export interface ClaimInfo {
  claim: string;
  label: string;
  value: string;
  status?: "ok" | "warn" | "error";
  note?: string;
}

const decodeSegment = (seg: string, name: string) => {
  let bytes: Uint8Array;
  try {
    bytes = base64ToBytes(normalizeBase64(seg));
  } catch {
    throw new Error(`The ${name} is not valid Base64URL.`);
  }
  const text = new TextDecoder().decode(bytes);
  try {
    return JSON.parse(text);
  } catch {
    if (name === "payload") return text; // JWS with non-JSON payload
    throw new Error(`The ${name} is not valid JSON.`);
  }
};

const CLAIM_LABELS: Record<string, string> = {
  iss: "Issuer",
  sub: "Subject",
  aud: "Audience",
  exp: "Expires",
  nbf: "Not before",
  iat: "Issued at",
  jti: "JWT ID",
};

export const decodeJwt = (token: string, now = Date.now()): DecodedJwt => {
  const t = token.trim().replace(/^Bearer\s+/i, "");
  if (!t) throw new Error("Paste a JWT to decode.");
  const parts = t.split(".");
  if (parts.length === 5) throw new Error("This looks like an encrypted JWE (5 segments). Only signed JWS tokens can be decoded without the key.");
  if (parts.length !== 3) throw new Error(`A JWT has 3 dot-separated segments; this has ${parts.length}.`);
  const header = decodeSegment(parts[0], "header");
  if (!header || typeof header !== "object" || Array.isArray(header)) throw new Error("The header must be a JSON object.");
  const payload = decodeSegment(parts[1], "payload");

  const claims: ClaimInfo[] = [];
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    const p = payload as Record<string, unknown>;
    for (const key of Object.keys(CLAIM_LABELS)) {
      if (!(key in p)) continue;
      const v = p[key];
      const info: ClaimInfo = { claim: key, label: CLAIM_LABELS[key], value: Array.isArray(v) ? v.join(", ") : String(v) };
      if (key === "exp" || key === "nbf" || key === "iat") {
        if (typeof v !== "number") {
          info.status = "error";
          info.note = "Should be a NumericDate (seconds since epoch).";
        } else {
          const ms = v * 1000;
          info.value = `${v} · ${new Date(ms).toISOString()}`;
          if (key === "exp") {
            info.status = ms < now ? "error" : "ok";
            info.note = ms < now ? "Token has expired." : "Not expired.";
          } else if (key === "nbf") {
            info.status = ms > now ? "warn" : "ok";
            info.note = ms > now ? "Token is not valid yet." : "Active.";
          } else if (ms > now + 60_000) {
            info.status = "warn";
            info.note = "Issued in the future (clock skew?).";
          }
        }
      }
      claims.push(info);
    }
  }
  const alg = String(header.alg ?? "");
  if (alg.toLowerCase() === "none") {
    claims.unshift({ claim: "alg", label: "Algorithm", value: "none", status: "error", note: "Unsigned token — never accept alg \"none\" on a server." });
  }
  return { header, payload, signature: parts[2], signingInput: `${parts[0]}.${parts[1]}`, claims };
};

/* ---------------- Signature verification (WebCrypto) ---------------- */

type Alg = "HS256" | "HS384" | "HS512" | "RS256" | "RS384" | "RS512" | "PS256" | "PS384" | "PS512" | "ES256" | "ES384" | "ES512";

export const SUPPORTED_ALGS: Alg[] = ["HS256", "HS384", "HS512", "RS256", "RS384", "RS512", "PS256", "PS384", "PS512", "ES256", "ES384", "ES512"];

const hashOf = (alg: string) => `SHA-${alg.slice(2)}`;

const pemToDer = (pem: string) => {
  const m = /-----BEGIN ([A-Z ]+)-----([\s\S]+?)-----END \1-----/.exec(pem);
  if (!m) throw new Error("Expected a PEM block (-----BEGIN PUBLIC KEY----- …).");
  if (m[1] !== "PUBLIC KEY") throw new Error(`Use an SPKI public key ("BEGIN PUBLIC KEY"), not "${m[1]}".`);
  return base64ToBytes(m[2].replace(/\s+/g, ""));
};

export const verifyJwt = async (decoded: DecodedJwt, key: string, keyEncoding: "utf8" | "base64" = "utf8"): Promise<boolean> => {
  const alg = String(decoded.header.alg) as Alg;
  if (!SUPPORTED_ALGS.includes(alg)) throw new Error(`Algorithm "${decoded.header.alg}" can't be verified here.`);
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("WebCrypto is unavailable (requires a secure context).");
  const data = new TextEncoder().encode(decoded.signingInput);
  let sig: Uint8Array;
  try {
    sig = base64ToBytes(normalizeBase64(decoded.signature));
  } catch {
    throw new Error("The signature segment is not valid Base64URL.");
  }
  const hash = hashOf(alg);
  if (alg.startsWith("HS")) {
    if (!key) throw new Error("Enter the shared secret.");
    const raw = keyEncoding === "base64" ? base64ToBytes(normalizeBase64(key)) : new TextEncoder().encode(key);
    const k = await subtle.importKey("raw", raw, { name: "HMAC", hash }, false, ["verify"]);
    return subtle.verify("HMAC", k, sig, data);
  }
  const der = pemToDer(key);
  if (alg.startsWith("RS") || alg.startsWith("PS")) {
    const name = alg.startsWith("RS") ? "RSASSA-PKCS1-v1_5" : "RSA-PSS";
    const k = await subtle.importKey("spki", der, { name, hash }, false, ["verify"]);
    return subtle.verify(name === "RSA-PSS" ? { name, saltLength: Number(alg.slice(2)) / 8 } : name, k, sig, data);
  }
  const namedCurve = alg === "ES256" ? "P-256" : alg === "ES384" ? "P-384" : "P-521";
  const k = await subtle.importKey("spki", der, { name: "ECDSA", namedCurve }, false, ["verify"]);
  return subtle.verify({ name: "ECDSA", hash }, k, sig, data);
};
