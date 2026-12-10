import { describe, expect, it } from "vitest";
import { findJsonErrorOffset, formatJson, offsetToLineCol } from "../json";
import { decodeBase64Text, encodeBase64Text, normalizeBase64, parseUrl, urlDecode, urlEncode, encodeEntities } from "../encoding";
import { inspectUuid, uuidV4, uuidV7 } from "../uuid";
import { detectUnit, parseTimeInput, isoWeek } from "../timestamp";
import { captureGroupLabels, runRegex } from "../regex";

describe("json", () => {
  it("formats, minifies and sorts", () => {
    const r = formatJson('{"b":1,"a":[1,{"d":2,"c":3}]}', { indent: 2, sortKeys: true });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.output).toBe('{\n  "a": [\n    1,\n    {\n      "c": 3,\n      "d": 2\n    }\n  ],\n  "b": 1\n}');
      expect(r.stats).toMatchObject({ type: "object", keys: 4, depth: 3 });
    }
    const m = formatJson('{ "a" : 1 }', { indent: 0 });
    expect(m.ok && m.output).toBe('{"a":1}');
  });
  it("reports error location", () => {
    const r = formatJson('{\n  "a": 1,\n  "b": }', { indent: 2 });
    expect(r.ok).toBe(false);
    if (r.ok === false) {
      expect(r.line).toBe(3);
      expect(r.column).toBeGreaterThan(0);
    }
    expect(formatJson("   ", { indent: 2 }).ok).toBe(false);
  });
  it("scans error offsets", () => {
    expect(findJsonErrorOffset('{"a":1}')).toBeNull();
    expect(findJsonErrorOffset('{"a":1,}')).toBe(7);
    expect(findJsonErrorOffset("[1, 2")).toBe(5);
    expect(findJsonErrorOffset('{"a": tru}')).toBe(6);
    expect(findJsonErrorOffset('"bad \\x"')).toBe(6);
    expect(findJsonErrorOffset("01")).toBe(1);
    expect(findJsonErrorOffset('{"a":1} x')).toBe(8);
  });
  it("maps offsets", () => {
    expect(offsetToLineCol("ab\ncd", 4)).toEqual({ line: 2, column: 2 });
  });
});

describe("base64 / url / entities", () => {
  it("round-trips UTF-8", () => {
    const s = "Hello, Atherin 👋 — ünïcödé";
    const b = encodeBase64Text(s);
    expect(b).toBe(Buffer.from(s).toString("base64"));
    expect(decodeBase64Text(b).text).toBe(s);
    expect(encodeBase64Text("??>", true)).toBe(Buffer.from("??>").toString("base64url"));
  });
  it("accepts url-safe, unpadded and whitespace", () => {
    expect(normalizeBase64("Pz8-\n")).toBe("Pz8+");
    expect(decodeBase64Text("aGk").text).toBe("hi");
    expect(() => normalizeBase64("ab$c")).toThrow();
    expect(() => normalizeBase64("abcde")).toThrow();
  });
  it("hex-dumps binary", () => {
    const r = decodeBase64Text(Buffer.from([0xff, 0xfe, 0x00, 0x41]).toString("base64"));
    expect(r.binary).toBe(true);
    expect(r.text).toContain("ff fe 00 41");
  });
  it("url encodes / decodes / parses", () => {
    expect(urlEncode("a b&c/d", "component")).toBe("a%20b%26c%2Fd");
    expect(urlEncode("https://x.com/a b?q=1&r=2", "uri")).toBe("https://x.com/a%20b?q=1&r=2");
    expect(urlDecode("a+b%20c", true)).toBe("a b c");
    expect(() => urlDecode("%E0%A4%A")).toThrow();
    const p = parseUrl("https://ex.com:8443/p%20q?x=1&x=2&y=#h");
    expect(p.port).toBe("8443");
    expect(p.pathname).toBe("/p q");
    expect(p.params).toEqual([["x", "1"], ["x", "2"], ["y", ""]]);
    expect(() => parseUrl("not a url")).toThrow();
  });
  it("encodes entities", () => {
    expect(encodeEntities(`<a href="x">Tom & 'Jerry'</a>`, "minimal")).toBe("&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;");
    expect(encodeEntities("© é 😀", "named")).toBe("&copy; &#233; &#128512;");
    expect(encodeEntities("é<", "numeric")).toBe("&#xE9;&#x3C;");
  });
});

describe("uuid", () => {
  it("generates valid v4 and ordered v7", () => {
    const re = /^[0-9a-f]{8}-[0-9a-f]{4}-[47][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    const v4 = uuidV4();
    expect(v4).toMatch(re);
    expect(inspectUuid(v4)).toMatchObject({ valid: true, version: 4, variant: "RFC 9562" });
    const batch = Array.from({ length: 200 }, () => uuidV7(1_767_225_600_000));
    expect([...batch].sort()).toEqual(batch); // monotonic within the same ms
    expect(new Set(batch).size).toBe(200);
    const info = inspectUuid(batch[0]);
    expect(info.version).toBe(7);
    expect(info.timestamp?.toISOString()).toBe("2026-01-01T00:00:00.000Z");
  });
  it("inspects special and invalid ids", () => {
    expect(inspectUuid("00000000-0000-0000-0000-000000000000").note).toBe("Nil UUID");
    expect(inspectUuid("{6ba7b810-9dad-11d1-80b4-00c04fd430c8}").version).toBe(1);
    expect(inspectUuid("6ba7b810-9dad-11d1-80b4-00c04fd430c8").timestamp?.getUTCFullYear()).toBe(1998);
    expect(inspectUuid("nope").valid).toBe(false);
  });
});

describe("timestamp", () => {
  it("detects units", () => {
    expect(detectUnit("1767225600")).toBe("s");
    expect(detectUnit("1767225600000")).toBe("ms");
    expect(detectUnit("1767225600000000")).toBe("us");
    expect(detectUnit("1767225600000000000")).toBe("ns");
    expect(parseTimeInput("1767225600", "auto").ms).toBe(1767225600000);
    expect(parseTimeInput("2026-01-01T00:00:00Z", "auto")).toEqual({ ms: 1767225600000, detected: "date" });
    expect(() => parseTimeInput("garbage", "auto")).toThrow();
    expect(() => parseTimeInput("99999999999999999999999", "s")).toThrow();
  });
  it("computes ISO weeks", () => {
    expect(isoWeek(Date.UTC(2026, 0, 1))).toBe(1);
    expect(isoWeek(Date.UTC(2027, 0, 1))).toBe(53);
  });
});

describe("regex", () => {
  it("labels groups in source order", () => {
    expect(captureGroupLabels(String.raw`(a)(?:b)(?<name>c)[(]\((d)(?=e)`)).toEqual(["$1", "name", "$3"]);
  });
  it("finds matches with groups and replaces", () => {
    const r = runRegex(String.raw`(?<user>\w+)@(\w+)\.com`, "g", "a@b.com x c@d.com", "$<user>");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.matches.map((m) => m.text)).toEqual(["a@b.com", "c@d.com"]);
      expect(r.matches[0].groups).toEqual([{ name: "user", value: "a" }, { name: "$2", value: "b" }]);
      expect(r.replaced).toBe("a x c");
    }
  });
  it("handles non-global, empty matches and bad input", () => {
    const one = runRegex("o", "", "foo");
    expect(one.ok && one.matches.length).toBe(1);
    const empty = runRegex("x*", "g", "ab");
    expect(empty.ok && empty.matches.length).toBe(3);
    expect(runRegex("(", "g", "").ok).toBe(false);
    expect(runRegex("a", "gg", "").ok).toBe(false);
    expect(runRegex("a", "z", "").ok).toBe(false);
    const many = runRegex("a", "g", "a".repeat(5000));
    expect(many.ok && many.truncated).toBe(true);
  });
});
