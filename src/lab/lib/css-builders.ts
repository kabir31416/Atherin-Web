export interface GradientStop {
  id: string;
  color: string;
  position: number; // 0–100
}

export type GradientType = "linear" | "radial" | "conic";

export const buildGradient = (type: GradientType, angle: number, stops: GradientStop[], shape: "circle" | "ellipse" = "circle", repeating = false) => {
  const sorted = [...stops].sort((a, b) => a.position - b.position);
  const list = sorted.map((s) => `${s.color} ${s.position}%`).join(", ");
  const prefix = repeating ? "repeating-" : "";
  if (type === "linear") return `${prefix}linear-gradient(${angle}deg, ${list})`;
  if (type === "radial") return `${prefix}radial-gradient(${shape} at center, ${list})`;
  return `${prefix}conic-gradient(from ${angle}deg at center, ${list})`;
};

export interface ShadowLayer {
  id: string;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number; // 0–100
  inset: boolean;
}

const hexToRgba = (hex: string, opacity: number) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return hex;
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${Math.round(opacity) / 100})`;
};

export const buildShadow = (layers: ShadowLayer[]) =>
  layers.length
    ? layers
        .map((l) => `${l.inset ? "inset " : ""}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${hexToRgba(l.color, l.opacity)}`)
        .join(", ")
    : "none";
