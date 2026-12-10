import { md5, sha1 } from "@noble/hashes/legacy.js";
import { sha224, sha256, sha384, sha512 } from "@noble/hashes/sha2.js";
import { sha3_256, sha3_512 } from "@noble/hashes/sha3.js";
import { hmac } from "@noble/hashes/hmac.js";
import { bytesToBase64 } from "./encoding";

export const HASH_ALGS = ["MD5", "SHA-1", "SHA-224", "SHA-256", "SHA-384", "SHA-512", "SHA3-256", "SHA3-512"] as const;
export type HashAlg = (typeof HASH_ALGS)[number];

export const WEAK_ALGS: HashAlg[] = ["MD5", "SHA-1"];

const impl = { "MD5": md5, "SHA-1": sha1, "SHA-224": sha224, "SHA-256": sha256, "SHA-384": sha384, "SHA-512": sha512, "SHA3-256": sha3_256, "SHA3-512": sha3_512 };

export const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");

export const encodeDigest = (b: Uint8Array, enc: "hex" | "HEX" | "base64") =>
  enc === "base64" ? bytesToBase64(b) : enc === "HEX" ? toHex(b).toUpperCase() : toHex(b);

export const digest = (alg: HashAlg, data: Uint8Array, hmacKey?: Uint8Array) => {
  const h = impl[alg];
  return hmacKey ? hmac(h, hmacKey, data) : h(data);
};

/** Incremental hashing of a File in chunks, entirely in the browser. */
export const digestFile = async (
  alg: HashAlg,
  file: Blob,
  onProgress?: (fraction: number) => void,
  hmacKey?: Uint8Array,
  chunk = 4 * 1024 * 1024,
) => {
  const h = hmacKey ? hmac.create(impl[alg], hmacKey) : impl[alg].create();
  for (let off = 0; off < file.size; off += chunk) {
    const buf = new Uint8Array(await file.slice(off, off + chunk).arrayBuffer());
    h.update(buf);
    onProgress?.(Math.min(1, (off + chunk) / file.size));
  }
  return h.digest();
};
