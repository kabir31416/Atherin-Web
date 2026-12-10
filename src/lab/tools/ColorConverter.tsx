import { useMemo, useState } from "react";
import ToolOutput from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import { Notice, StatusChip, TextField, ToolGuide } from "../components/controls";
import { contrastRatio, formats, parseColor, toHex, wcag, type RGBA } from "../lib/color";

const tryParse = (s: string): { ok: true; c: RGBA } | { ok: false; error: string } => {
  try {
    return { ok: true, c: parseColor(s) };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
};

const ColorConverter = () => {
  const [input, setInput] = useState("#FF743D");
  const [bg, setBg] = useState("#09090D");
  const fg = useMemo(() => tryParse(input), [input]);
  const back = useMemo(() => tryParse(bg), [bg]);
  const f = fg.ok ? formats(fg.c) : null;
  const ratio = fg.ok && back.ok ? contrastRatio(fg.c, back.c) : null;
  const w = ratio ? wcag(ratio) : null;

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_1fr]">
        <div className="lab-panel space-y-4 p-4">
          <div className="flex items-end gap-3">
            <TextField label="Colour" value={input} onChange={setInput} className="flex-1" placeholder="#ff743d, rgb(…), hsl(…), oklch(…)" error={fg.ok === false ? fg.error : null} />
            <label className="mb-[1px] block">
              <span className="sr-only">Pick colour</span>
              <input type="color" value={fg.ok ? toHex({ ...fg.c, a: 1 }) : "#000000"} onChange={(e) => setInput(e.target.value)} className="h-10 w-12 cursor-pointer rounded-xl border border-white/10 bg-night-900 p-1" />
            </label>
          </div>
          <div className="lab-checker h-36 overflow-hidden rounded-2xl border border-white/10">
            <div className="h-full w-full" style={{ background: f?.rgb ?? "transparent" }} />
          </div>
          <p className="text-[12px] text-mist-400">Accepts hex (3/4/6/8 digits), rgb(), hsl(), hwb(), oklch(), cmyk() and common names.</p>
        </div>
        <ToolOutput label="Formats" isEmpty={!f} empty="Enter a valid colour.">
          {f && (
            <ul className="divide-y divide-white/[0.05]">
              {Object.entries(f).map(([k, v]) => (
                <li key={k} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="w-14 font-mono text-[11px] uppercase tracking-[0.12em] text-mist-400">{k}</span>
                  <span className="min-w-0 flex-1 break-all font-mono text-[13px] text-mist-100">{v}</span>
                  <CopyButton value={v} />
                </li>
              ))}
            </ul>
          )}
        </ToolOutput>
      </div>

      <div className="lab-panel grid gap-5 p-4 md:grid-cols-[minmax(0,320px)_1fr]">
        <div className="space-y-3">
          <h2 className="lab-panel-title">WCAG contrast</h2>
          <div className="flex items-end gap-3">
            <TextField label="Background" value={bg} onChange={setBg} className="flex-1" error={back.ok === false ? back.error : null} />
            <input type="color" aria-label="Pick background" value={back.ok ? toHex({ ...back.c, a: 1 }) : "#000000"} onChange={(e) => setBg(e.target.value)} className="mb-[1px] h-10 w-12 cursor-pointer rounded-xl border border-white/10 bg-night-900 p-1" />
          </div>
          {ratio && <p className="font-mono text-3xl text-mist-100">{ratio.toFixed(2)}:1</p>}
        </div>
        {ratio && w ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 p-4" style={{ background: bg, color: f?.rgb }}>
              <p className="text-[15px]">Normal text sample — The quick brown fox.</p>
              <p className="mt-2 text-[22px] font-semibold">Large text sample</p>
            </div>
            <ul className="space-y-2 text-[13px] text-mist-200">
              {[
                ["AA normal text (4.5:1)", w.aaNormal],
                ["AA large text (3:1)", w.aaLarge],
                ["AAA normal text (7:1)", w.aaaNormal],
                ["AAA large text (4.5:1)", w.aaaLarge],
                ["UI components & graphics (3:1)", w.nonText],
              ].map(([label, pass]) => (
                <li key={label as string} className="flex items-center justify-between gap-2">
                  {label}
                  <StatusChip status={pass ? "pass" : "fail"}>{pass ? "pass" : "fail"}</StatusChip>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <Notice tone="info">Enter valid foreground and background colours.</Notice>
        )}
      </div>
      <ToolGuide steps={["Type a colour in any CSS format, or use the picker.", "Copy the equivalent HEX, RGB, HSL, HWB, OKLCH or CMYK value.", "Check WCAG 2.x contrast against a background (semi-transparent colours are composited first)."]} example={"#FF743D → rgb(255 116 61) → hsl(17 100% 62%)"} onExample={() => { setInput("#FF743D"); setBg("#09090D"); }} />
    </>
  );
};

export default ColorConverter;
