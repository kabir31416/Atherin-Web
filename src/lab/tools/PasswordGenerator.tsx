import { useState } from "react";
import ToolOutput from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import { Notice, Range, RunButton, Toggle, ToolGuide } from "../components/controls";
import { generatePassword, poolEntropy, type PasswordOptions } from "../lib/password";
import { cn } from "@/lib/utils";

const strengthOf = (bits: number) =>
  bits >= 128 ? { label: "Excellent", cls: "bg-emerald-400", w: 100 } : bits >= 80 ? { label: "Strong", cls: "bg-emerald-400", w: 80 } : bits >= 60 ? { label: "Good", cls: "bg-amber-300", w: 60 } : bits >= 40 ? { label: "Weak", cls: "bg-flare-500", w: 40 } : { label: "Very weak", cls: "bg-red-400", w: 20 };

const PasswordGenerator = () => {
  const [o, setO] = useState<PasswordOptions>({ length: 20, lower: true, upper: true, digits: true, symbols: true, excludeAmbiguous: false, requireEach: true });
  const [count, setCount] = useState(5);
  const [list, setList] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [reveal, setReveal] = useState(true);
  const set = <K extends keyof PasswordOptions>(k: K, v: PasswordOptions[K]) => setO((cur) => ({ ...cur, [k]: v }));

  const generate = () => {
    try {
      setError(null);
      setList(Array.from({ length: count }, () => generatePassword(o)));
    } catch (e) {
      setError((e as Error).message);
      setList([]);
    }
  };
  const bits = poolEntropy(o);
  const s = strengthOf(bits);

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,360px)_1fr]">
        <div className="lab-panel space-y-5 p-4">
          <Range label="Length" value={o.length} onChange={(v) => set("length", v)} min={8} max={128} />
          <div className="space-y-3">
            <Toggle checked={o.lower} onChange={(v) => set("lower", v)} label="Lowercase (a–z)" />
            <Toggle checked={o.upper} onChange={(v) => set("upper", v)} label="Uppercase (A–Z)" />
            <Toggle checked={o.digits} onChange={(v) => set("digits", v)} label="Digits (0–9)" />
            <Toggle checked={o.symbols} onChange={(v) => set("symbols", v)} label="Symbols (!@#$…)" />
            <Toggle checked={o.excludeAmbiguous} onChange={(v) => set("excludeAmbiguous", v)} label="Exclude look-alikes (I l 1 O 0 o)" />
            <Toggle checked={o.requireEach} onChange={(v) => set("requireEach", v)} label="At least one from each set" />
          </div>
          <Range label="Passwords" value={count} onChange={setCount} min={1} max={20} />
          <div>
            <div className="mb-1.5 flex justify-between text-[12.5px]">
              <span className="text-mist-300">Entropy</span>
              <span className="font-mono text-mist-100">
                ~{Math.round(bits)} bits · {s.label}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-night-600" aria-hidden="true">
              <div className={cn("h-full rounded-full transition-[width] duration-300", s.cls)} style={{ width: `${s.w}%` }} />
            </div>
          </div>
          <RunButton onClick={generate} className="w-full">
            Generate
          </RunButton>
        </div>
        <ToolOutput
          label="Passwords"
          isEmpty={!list.length && !error}
          empty="Press Generate. Passwords are created with crypto.getRandomValues and never leave this page."
          error={error ? <Notice tone="error">{error}</Notice> : undefined}
          actions={
            <>
              <button type="button" className="lab-btn-ghost" onClick={() => setReveal((r) => !r)} aria-pressed={!reveal}>
                {reveal ? "Hide" : "Show"}
              </button>
              <CopyButton value={list.join("\n")} label="Copy all" />
            </>
          }
        >
          <ul className="divide-y divide-white/[0.05]">
            {list.map((p, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <span className={cn("min-w-0 break-all font-mono text-[14px] text-mist-100", !reveal && "select-none blur-sm")}>{p}</span>
                <CopyButton value={p} />
              </li>
            ))}
          </ul>
        </ToolOutput>
      </div>
      <ToolGuide
        steps={["Choose length and character sets — 16+ characters is a sensible minimum.", "Generate: characters are picked with unbiased rejection sampling from the Web Crypto CSPRNG.", "Copy a password into your password manager. Nothing is stored or transmitted."]}
        notes="Entropy shown is the theoretical maximum for a uniformly random password from the selected pool."
      />
    </>
  );
};

export default PasswordGenerator;
