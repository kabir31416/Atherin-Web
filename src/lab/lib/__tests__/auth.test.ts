import { describe, expect, it } from "vitest";
import { createHmac, generateKeyPairSync, sign as nodeSign } from "node:crypto";
import { decodeJwt, verifyJwt } from "../jwt";
import { digest, digestFile, encodeDigest, toHex } from "../hash";
import { generatePassword, poolEntropy, randomInt, type PasswordOptions } from "../password";
import { composition } from "../strength";

const b64u = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
const hs = (payload: object, secret: string, alg = "HS256") => {
  const h = b64u({ alg, typ: "JWT" });
  const p = b64u(payload);
  const s = createHmac(`sha${alg.slice(2)}`, secret).update(`${h}.${p}`).digest("base64url");
  return `${h}.${p}.${s}`;
};

describe("jwt", () => {
  it("decodes and checks claims", () => {
    const now = Date.UTC(2026, 0, 1);
    const t = hs({ sub: "1", exp: now / 1000 - 10, nbf: now / 1000 + 100, iat: now / 1000 }, "k");
    const d = decodeJwt(`Bearer ${t}`, now);
    expect(d.header.alg).toBe("HS256");
    const byClaim = Object.fromEntries(d.claims.map((c) => [c.claim, c]));
    expect(byClaim.exp.status).toBe("error");
    expect(byClaim.nbf.status).toBe("warn");
    expect(byClaim.sub.value).toBe("1");
  });
  it("rejects malformed tokens", () => {
    expect(() => decodeJwt("a.b")).toThrow(/3 dot-separated/);
    expect(() => decodeJwt("a.b.c.d.e")).toThrow(/JWE/);
    expect(() => decodeJwt("!!!.e30.x")).toThrow(/header/);
    const none = decodeJwt(`${b64u({ alg: "none" })}.${b64u({ a: 1 })}.`);
    expect(none.claims[0].status).toBe("error");
  });
  it("verifies HMAC signatures", async () => {
    for (const alg of ["HS256", "HS384", "HS512"]) {
      const t = hs({ a: 1 }, "s3cret", alg);
      expect(await verifyJwt(decodeJwt(t), "s3cret")).toBe(true);
      expect(await verifyJwt(decodeJwt(t), "wrong")).toBe(false);
    }
    const t = hs({ a: 1 }, Buffer.from("raw-key").toString());
    expect(await verifyJwt(decodeJwt(t), Buffer.from("raw-key").toString("base64"), "base64")).toBe(true);
  });
  it("verifies RS256 / PS256 / ES256 with PEM keys", async () => {
    const make = (alg: string, kp: ReturnType<typeof generateKeyPairSync>, opts: object) => {
      const h = b64u({ alg });
      const p = b64u({ sub: "x" });
      const sig = nodeSign(`sha${alg.slice(2)}`, Buffer.from(`${h}.${p}`), { key: kp.privateKey, ...opts }).toString("base64url");
      return { token: `${h}.${p}.${sig}`, pem: kp.publicKey.export({ type: "spki", format: "pem" }).toString() };
    };
    const rsa = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const ec = generateKeyPairSync("ec", { namedCurve: "P-256" });
    const cases = [
      make("RS256", rsa, {}),
      make("PS256", rsa, { padding: 6, saltLength: 32 }),
      make("ES256", ec, { dsaEncoding: "ieee-p1363" }),
    ];
    for (const c of cases) expect(await verifyJwt(decodeJwt(c.token), c.pem)).toBe(true);
    const other = generateKeyPairSync("rsa", { modulusLength: 2048 }).publicKey.export({ type: "spki", format: "pem" }).toString();
    expect(await verifyJwt(decodeJwt(cases[0].token), other)).toBe(false);
    await expect(verifyJwt(decodeJwt(cases[0].token), "not a pem")).rejects.toThrow(/PEM/);
  });
});

describe("hash", () => {
  const enc = new TextEncoder();
  it("matches known vectors", () => {
    expect(toHex(digest("MD5", enc.encode("abc")))).toBe("900150983cd24fb0d6963f7d28e17f72");
    expect(toHex(digest("SHA-1", enc.encode("abc")))).toBe("a9993e364706816aba3e25717850c26c9cd0d89d");
    expect(toHex(digest("SHA-256", enc.encode("hello")))).toBe("2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824");
    expect(toHex(digest("SHA3-256", enc.encode("")))).toBe("a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a");
    expect(toHex(digest("SHA-256", enc.encode("msg"), enc.encode("key")))).toBe(createHmac("sha256", "key").update("msg").digest("hex"));
    expect(encodeDigest(digest("SHA-256", enc.encode("hello")), "base64")).toBe(Buffer.from("2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824", "hex").toString("base64"));
  });
  it("hashes blobs in chunks identically", async () => {
    const data = new Uint8Array(1_000_003).map((_, i) => i % 251);
    const whole = toHex(digest("SHA-512", data));
    let last = 0;
    const chunked = toHex(await digestFile("SHA-512", new Blob([data]), (f) => (last = f), undefined, 65536));
    expect(chunked).toBe(whole);
    expect(last).toBe(1);
  });
});

describe("password", () => {
  const base: PasswordOptions = { length: 24, lower: true, upper: true, digits: true, symbols: true, excludeAmbiguous: true, requireEach: true };
  it("respects options", () => {
    for (let i = 0; i < 200; i++) {
      const p = generatePassword(base);
      expect(p).toHaveLength(24);
      expect(p).toMatch(/[a-z]/);
      expect(p).toMatch(/[A-Z]/);
      expect(p).toMatch(/\d/);
      expect(p).toMatch(/[^A-Za-z0-9]/);
      expect(p).not.toMatch(/[Il1O0o]/);
    }
    expect(generatePassword({ ...base, upper: false, symbols: false, digits: false, excludeAmbiguous: false })).toMatch(/^[a-z]{24}$/);
    expect(() => generatePassword({ ...base, lower: false, upper: false, digits: false, symbols: false })).toThrow();
    expect(() => generatePassword({ ...base, length: 2 })).toThrow();
  });
  it("is unbiased enough", () => {
    const counts = new Array(10).fill(0);
    for (let i = 0; i < 20000; i++) counts[randomInt(10)]++;
    for (const c of counts) expect(Math.abs(c - 2000)).toBeLessThan(250);
    expect(Math.round(poolEntropy({ ...base, excludeAmbiguous: false, symbols: false, length: 10 }))).toBe(60);
  });
  it("describes composition", () => {
    expect(composition("aB3!é")).toMatchObject({ length: 5, lower: true, upper: true, digits: true, symbols: true, unicode: true });
  });
});
