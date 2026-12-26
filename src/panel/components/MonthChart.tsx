import { useState } from "react";
import { money } from "../format";

interface Row {
  month: string;
  invoiced: number;
  collected: number;
}
const SERIES = [
  { key: "invoiced", label: "Invoiced", color: "#8F6BFF" },
  { key: "collected", label: "Collected", color: "#F2672F" },
] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthLabel = (m: string) => MONTHS[Number(m.slice(5)) - 1];

/** compact taka for axis ticks: 1.2L, 35K */
const compact = (paisa: number) => {
  const t = paisa / 100;
  if (t >= 1e7) return `${+(t / 1e7).toFixed(1)}Cr`;
  if (t >= 1e5) return `${+(t / 1e5).toFixed(1)}L`;
  if (t >= 1e3) return `${+(t / 1e3).toFixed(0)}K`;
  return String(Math.round(t));
};
const niceMax = (v: number) => {
  if (v <= 0) return 100000;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
};

/** Grouped bars: invoiced vs collected per month, last 12 months. */
export const MonthChart = ({ rows }: { rows: Row[] }) => {
  const [hover, setHover] = useState<number | null>(null);
  const W = 960;
  const H = 260;
  const pad = { l: 44, r: 8, t: 12, b: 26 };
  const max = niceMax(Math.max(...rows.flatMap((r) => [r.invoiced, r.collected])));
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const band = iw / rows.length;
  const bw = Math.min(18, (band - 16) / 2);
  const y = (v: number) => pad.t + ih - (v / max) * ih;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  const empty = rows.every((r) => !r.invoiced && !r.collected);

  return (
    <figure>
      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-mist-300" aria-hidden>
        {SERIES.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-2">
            <span className="size-2.5 rounded-sm" style={{ background: s.color }} /> {s.label}
          </span>
        ))}
      </div>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Invoiced and collected amounts for each of the last 12 months. Table follows.">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.07)" />
              <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="fill-mist-400 text-[11px] tabular-nums">
                {compact(t)}
              </text>
            </g>
          ))}
          {rows.map((r, i) => {
            const x0 = pad.l + i * band + (band - bw * 2 - 2) / 2;
            return (
              <g key={r.month} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <rect x={pad.l + i * band} y={pad.t} width={band} height={ih} fill={hover === i ? "rgba(255,255,255,0.04)" : "transparent"} />
                {SERIES.map((s, j) => {
                  const v = r[s.key];
                  const h = Math.max(v ? 2 : 0, (v / max) * ih);
                  return <path key={s.key} d={barPath(x0 + j * (bw + 2), pad.t + ih - h, bw, h)} fill={s.color} />;
                })}
                <text x={pad.l + i * band + band / 2} y={H - 8} textAnchor="middle" className="fill-mist-400 text-[11px]">
                  {monthLabel(r.month)}
                </text>
              </g>
            );
          })}
          <line x1={pad.l} x2={W - pad.r} y1={pad.t + ih} y2={pad.t + ih} stroke="rgba(255,255,255,0.18)" />
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-lg border border-white/10 bg-night-950/95 px-3 py-2 text-xs shadow-xl"
            style={{ left: `${((pad.l + hover * band + band / 2) / W) * 100}%` }}
          >
            <p className="mb-1 font-medium text-mist-100">
              {monthLabel(rows[hover].month)} {rows[hover].month.slice(0, 4)}
            </p>
            {SERIES.map((s) => (
              <p key={s.key} className="flex items-center gap-2 whitespace-nowrap text-mist-300">
                <span className="size-2 rounded-sm" style={{ background: s.color }} />
                {s.label} <span className="ml-auto pl-3 tabular-nums text-mist-100">{money(rows[hover][s.key])}</span>
              </p>
            ))}
          </div>
        )}
        {empty && <p className="absolute inset-0 grid place-items-center text-sm text-mist-400">No invoices or payments in the last 12 months yet.</p>}
      </div>
      <table className="sr-only">
        <caption>Invoiced and collected by month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Invoiced</th>
            <th scope="col">Collected</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.month}>
              <th scope="row">{r.month}</th>
              <td>{money(r.invoiced)}</td>
              <td>{money(r.collected)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

/** bar with 3px rounded top, square at the baseline */
const barPath = (x: number, y: number, w: number, h: number) => {
  if (h <= 0) return "";
  const r = Math.min(3, h, w / 2);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
};
