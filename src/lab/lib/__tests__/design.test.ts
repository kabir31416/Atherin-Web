import { describe, expect, it } from "vitest";
import { calculateSubnet, formatIPv6, parseIPv6, splitSubnet } from "../subnet";
import { contrastRatio, formats, parseColor, wcag } from "../color";
import { buildGradient, buildShadow } from "../css-builders";

describe("subnet", () => {
  it("calculates IPv4", () => {
    const s = calculateSubnet("192.168.10.37/24");
    expect(s).toMatchObject({ network: "192.168.10.0", broadcast: "192.168.10.255", firstHost: "192.168.10.1", lastHost: "192.168.10.254", netmask: "255.255.255.0", wildcard: "0.0.0.255", ipClass: "C", scope: "Private (RFC 1918)" });
    expect(s.usableHosts).toBe(254n);
    expect(calculateSubnet("10.0.0.0/255.255.252.0").prefix).toBe(22);
    expect(calculateSubnet("8.8.8.8/31")).toMatchObject({ firstHost: "8.8.8.8", lastHost: "8.8.8.9", usableHosts: 2n, scope: "Public" });
    expect(calculateSubnet("1.2.3.4").prefix).toBe(32);
    expect(calculateSubnet("0.0.0.0/0").totalAddresses).toBe(2n ** 32n);
  });
  it("rejects invalid IPv4", () => {
    for (const bad of ["256.1.1.1/24", "1.2.3/24", "01.2.3.4/8", "1.2.3.4/33", "1.2.3.4/255.0.255.0", "1.2.3.4/8/9", ""]) expect(() => calculateSubnet(bad)).toThrow();
  });
  it("calculates IPv6", () => {
    const s = calculateSubnet("2001:db8:abcd:12::1/48");
    expect(s).toMatchObject({ network: "2001:db8:abcd::", lastHost: "2001:db8:abcd:ffff:ffff:ffff:ffff:ffff", scope: "Documentation" });
    expect(s.totalAddresses).toBe(2n ** 80n);
    expect(formatIPv6(parseIPv6("::ffff:192.0.2.1"))).toBe("::ffff:c000:201");
    expect(formatIPv6(parseIPv6("2001:0:0:1:0:0:0:1"))).toBe("2001:0:0:1::1");
    expect(calculateSubnet("fe80::1/64").scope).toBe("Link-local");
    for (const bad of ["2001:::1", "1:2:3:4:5:6:7:8:9", "gggg::", "1::2::3"]) expect(() => parseIPv6(bad)).toThrow();
  });
  it("splits", () => {
    const r = splitSubnet(calculateSubnet("10.0.0.0/24"), 26);
    expect(r.count).toBe(4n);
    expect(r.shown).toEqual(["10.0.0.0/26", "10.0.0.64/26", "10.0.0.128/26", "10.0.0.192/26"]);
    expect(splitSubnet(calculateSubnet("10.0.0.0/8"), 24).shown).toHaveLength(256);
    expect(() => splitSubnet(calculateSubnet("10.0.0.0/24"), 24)).toThrow();
  });
});

describe("color", () => {
  it("parses all formats to the same colour", () => {
    const want = { r: 255, g: 116, b: 61, a: 1 };
    for (const s of ["#FF743D", "ff743d", "rgb(255, 116, 61)", "rgb(255 116 61 / 1)", "hsl(17 100% 62%)", "oklch(0.7173 0.183 40.76)"]) {
      const c = parseColor(s);
      expect(Math.abs(c.r - want.r)).toBeLessThanOrEqual(2);
      expect(Math.abs(c.g - want.g)).toBeLessThanOrEqual(2);
      expect(Math.abs(c.b - want.b)).toBeLessThanOrEqual(2);
    }
    expect(parseColor("#0f08")).toEqual({ r: 0, g: 255, b: 0, a: 0.533 });
    expect(parseColor("cmyk(0% 100% 100% 0%)")).toMatchObject({ r: 255, g: 0, b: 0 });
    expect(parseColor("hwb(0 0% 0%)")).toMatchObject({ r: 255, g: 0, b: 0 });
    expect(() => parseColor("blurple")).toThrow();
    expect(() => parseColor("rgb(1,2)")).toThrow();
  });
  it("formats and computes contrast", () => {
    const f = formats(parseColor("#ff743d"));
    expect(f.hex).toBe("#ff743d");
    expect(f.rgb).toBe("rgb(255 116 61)");
    expect(f.hsl).toBe("hsl(17 100% 62%)");
    expect(f.cmyk).toBe("cmyk(0% 55% 76% 0%)");
    expect(contrastRatio(parseColor("#000"), parseColor("#fff"))).toBeCloseTo(21, 5);
    expect(contrastRatio(parseColor("#767676"), parseColor("#fff"))).toBeCloseTo(4.54, 2);
    expect(wcag(4.54)).toMatchObject({ aaNormal: true, aaaNormal: false });
  });
});

describe("css builders", () => {
  it("builds gradients and shadows", () => {
    const stops = [
      { id: "b", color: "#fff", position: 100 },
      { id: "a", color: "#000", position: 0 },
    ];
    expect(buildGradient("linear", 90, stops)).toBe("linear-gradient(90deg, #000 0%, #fff 100%)");
    expect(buildGradient("radial", 0, stops, "ellipse", true)).toBe("repeating-radial-gradient(ellipse at center, #000 0%, #fff 100%)");
    expect(buildGradient("conic", 45, stops)).toBe("conic-gradient(from 45deg at center, #000 0%, #fff 100%)");
    expect(buildShadow([{ id: "1", x: 0, y: 4, blur: 8, spread: -2, color: "#ff743d", opacity: 50, inset: true }])).toBe("inset 0px 4px 8px -2px rgb(255 116 61 / 0.5)");
    expect(buildShadow([])).toBe("none");
  });
});
