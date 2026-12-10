/* Colour parsing / conversion. Internal model: sRGB 0–255 + alpha 0–1. */

export interface RGBA {
  r: number;
  g: number;
  b: number;
  a: number;
}

const clamp = (v: number, lo = 0, hi = 255) => Math.min(hi, Math.max(lo, v));
const round = (v: number, d = 0) => {
  const f = 10 ** d;
  return Math.round(v * f) / f;
};

const NAMED: Record<string, string> = {
  black: "#000000", white: "#ffffff", red: "#ff0000", green: "#008000", blue: "#0000ff", yellow: "#ffff00",
  cyan: "#00ffff", magenta: "#ff00ff", gray: "#808080", grey: "#808080", orange: "#ffa500", purple: "#800080",
  pink: "#ffc0cb", brown: "#a52a2a", navy: "#000080", teal: "#008080", silver: "#c0c0c0", gold: "#ffd700",
  indigo: "#4b0082", violet: "#ee82ee", coral: "#ff7f50", crimson: "#dc143c", tomato: "#ff6347", transparent: "#00000000",
};

/* ---- helpers ---- */
const hslToRgb = (h: number, s: number, l: number) => {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255 };
};

const rgbToHsl = ({ r, g, b }: RGBA) => {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return { h, s: s * 100, l: l * 100 };
};

const hwbToRgb = (h: number, w: number, bl: number) => {
  w /= 100;
  bl /= 100;
  if (w + bl >= 1) {
    const g = (w / (w + bl)) * 255;
    return { r: g, g, b: g };
  }
  const base = hslToRgb(h, 100, 50);
  const f = (c: number) => (c / 255) * (1 - w - bl) * 255 + w * 255;
  return { r: f(base.r), g: f(base.g), b: f(base.b) };
};

const toLinear = (c: number) => {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (c: number) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

const rgbToOklch = ({ r, g, b }: RGBA) => {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.sqrt(A * A + B * B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { l: L, c: C, h: C < 1e-4 ? 0 : H };
};

const oklchToRgb = (L: number, C: number, H: number) => {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return {
    r: fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  };
};

/* ---- parsing ---- */
const num = (s: string, pctScale = 1) => {
  const t = s.trim();
  if (t.endsWith("%")) return (parseFloat(t) / 100) * pctScale;
  const n = parseFloat(t);
  if (Number.isNaN(n)) throw new Error(`"${s}" is not a number.`);
  return n;
};
const hue = (s: string) => {
  const t = s.trim();
  const n = parseFloat(t);
  if (Number.isNaN(n)) throw new Error(`"${s}" is not a hue.`);
  if (t.endsWith("turn")) return n * 360;
  if (t.endsWith("rad")) return (n * 180) / Math.PI;
  if (t.endsWith("grad")) return n * 0.9;
  return ((n % 360) + 360) % 360;
};
const alpha = (s?: string) => (s === undefined ? 1 : clamp(num(s, 1), 0, 1));

const fnArgs = (body: string) => {
  // Accept "a, b, c[, d]" or "a b c [/ d]"
  const [main, slashAlpha] = body.split("/");
  const parts = main.includes(",") ? main.split(",") : main.trim().split(/\s+/);
  const args = parts.map((p) => p.trim()).filter(Boolean);
  if (slashAlpha !== undefined) args.push(slashAlpha.trim());
  return args;
};

export const parseColor = (input: string): RGBA => {
  const s = input.trim().toLowerCase();
  if (!s) throw new Error("Enter a colour.");
  if (NAMED[s]) return parseColor(NAMED[s]);
  const hex = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join("");
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? round(parseInt(h.slice(6, 8), 16) / 255, 3) : 1,
    };
  }
  const fn = /^(rgba?|hsla?|hwb|oklch|cmyk|device-cmyk)\((.*)\)$/.exec(s);
  if (!fn) throw new Error("Unrecognised format. Try #ff743d, rgb(255 116 61), hsl(17 100% 62%), oklch(0.72 0.18 42) or cmyk(0 55 76 0).");
  const args = fnArgs(fn[2]);
  const kind = fn[1];
  const need = (n: number) => {
    if (args.length < n || args.length > n + 1) throw new Error(`${kind}() expects ${n} values (plus optional alpha).`);
  };
  let rgb: { r: number; g: number; b: number };
  let a = 1;
  if (kind.startsWith("rgb")) {
    need(3);
    rgb = { r: num(args[0], 255), g: num(args[1], 255), b: num(args[2], 255) };
    a = alpha(args[3]);
  } else if (kind.startsWith("hsl")) {
    need(3);
    rgb = hslToRgb(hue(args[0]), clamp(parseFloat(args[1]), 0, 100), clamp(parseFloat(args[2]), 0, 100));
    a = alpha(args[3]);
  } else if (kind === "hwb") {
    need(3);
    rgb = hwbToRgb(hue(args[0]), clamp(parseFloat(args[1]), 0, 100), clamp(parseFloat(args[2]), 0, 100));
    a = alpha(args[3]);
  } else if (kind === "oklch") {
    need(3);
    rgb = oklchToRgb(clamp(num(args[0], 1), 0, 1), Math.max(0, num(args[1], 0.4)), hue(args[2]));
    a = alpha(args[3]);
  } else {
    need(4);
    const [c, m, y, k] = args.slice(0, 4).map((v) => clamp(v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v) > 1 ? parseFloat(v) / 100 : parseFloat(v), 0, 1));
    rgb = { r: 255 * (1 - c) * (1 - k), g: 255 * (1 - m) * (1 - k), b: 255 * (1 - y) * (1 - k) };
    a = alpha(args[4]);
  }
  if ([rgb.r, rgb.g, rgb.b].some((v) => Number.isNaN(v))) throw new Error("Couldn't read all channel values.");
  return { r: clamp(Math.round(rgb.r)), g: clamp(Math.round(rgb.g)), b: clamp(Math.round(rgb.b)), a };
};

/* ---- formatting ---- */
const h2 = (n: number) => Math.round(n).toString(16).padStart(2, "0");

export const toHex = (c: RGBA) => `#${h2(c.r)}${h2(c.g)}${h2(c.b)}${c.a < 1 ? h2(c.a * 255) : ""}`;

export const formats = (c: RGBA) => {
  const a = c.a < 1 ? ` / ${round(c.a, 3)}` : "";
  const hsl = rgbToHsl(c);
  const max = Math.max(c.r, c.g, c.b) / 255;
  const min = Math.min(c.r, c.g, c.b) / 255;
  const ok = rgbToOklch(c);
  const k = 1 - max;
  const cmyk = k >= 1 ? [0, 0, 0, 100] : [c.r, c.g, c.b].map((v) => round(((1 - v / 255 - k) / (1 - k)) * 100)).concat(round(k * 100));
  return {
    hex: toHex(c),
    rgb: `rgb(${c.r} ${c.g} ${c.b}${a})`,
    hsl: `hsl(${round(hsl.h)} ${round(hsl.s, 1)}% ${round(hsl.l, 1)}%${a})`,
    hwb: `hwb(${round(hsl.h)} ${round(min * 100, 1)}% ${round((1 - max) * 100, 1)}%${a})`,
    oklch: `oklch(${round(ok.l, 4)} ${round(ok.c, 4)} ${round(ok.h, 2)}${a})`,
    cmyk: `cmyk(${cmyk.join("% ")}%)`,
  };
};

/* ---- WCAG 2.x contrast ---- */
export const luminance = (c: RGBA) => 0.2126 * toLinear(c.r) + 0.7152 * toLinear(c.g) + 0.0722 * toLinear(c.b);

/** Alpha-composite fg over an opaque bg. */
export const composite = (fg: RGBA, bg: RGBA): RGBA => ({
  r: fg.r * fg.a + bg.r * (1 - fg.a),
  g: fg.g * fg.a + bg.g * (1 - fg.a),
  b: fg.b * fg.a + bg.b * (1 - fg.a),
  a: 1,
});

export const contrastRatio = (fg: RGBA, bg: RGBA) => {
  const f = luminance(composite(fg, { ...bg, a: 1 }));
  const b = luminance({ ...bg, a: 1 });
  const [hi, lo] = f > b ? [f, b] : [b, f];
  return (hi + 0.05) / (lo + 0.05);
};

export const wcag = (ratio: number) => ({
  aaNormal: ratio >= 4.5,
  aaLarge: ratio >= 3,
  aaaNormal: ratio >= 7,
  aaaLarge: ratio >= 4.5,
  nonText: ratio >= 3,
});
