import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import ToolInput from "../components/ToolInput";
import ToolOutput, { CodeOutput } from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import { Notice, TextField, Toggle, ToolGuide } from "../components/controls";
import type { RegexResult } from "../lib/regex";
import { cn } from "@/lib/utils";

const TIMEOUT_MS = 1500;
const FLAGS = [
  { f: "g", label: "global" },
  { f: "i", label: "ignore case" },
  { f: "m", label: "multiline" },
  { f: "s", label: "dotAll" },
  { f: "u", label: "unicode" },
  { f: "y", label: "sticky" },
] as const;

const EXAMPLE = {
  pattern: String.raw`(?<user>[\w.+-]+)@(?<domain>[\w-]+\.[\w.-]+)`,
  text: "Contact support@atherin.cc or sales.team@example.org.\nInvalid: user@localhost, @missing.com",
  replacement: "$<user> at $<domain>",
};

const useRegexWorker = () => {
  const worker = useRef<Worker | null>(null);
  const seq = useRef(0);
  const spawn = () => {
    worker.current?.terminate();
    worker.current = new Worker(new URL("../workers/regex.worker.ts", import.meta.url), { type: "module" });
  };
  useEffect(() => {
    spawn();
    return () => worker.current?.terminate();
  }, []);
  return (pattern: string, flags: string, text: string, replacement?: string) =>
    new Promise<RegexResult | { ok: false; error: string; timeout: true }>((resolve) => {
      if (!worker.current) spawn();
      const id = ++seq.current;
      const w = worker.current!;
      const timer = window.setTimeout(() => {
        spawn(); // kill the runaway evaluation
        resolve({ ok: false, error: `Stopped after ${TIMEOUT_MS / 1000}s — the pattern is likely catastrophically backtracking.`, timeout: true });
      }, TIMEOUT_MS);
      const onMsg = (e: MessageEvent<{ id: number; result: RegexResult }>) => {
        if (e.data.id !== id) return;
        window.clearTimeout(timer);
        w.removeEventListener("message", onMsg);
        resolve(e.data.result);
      };
      w.addEventListener("message", onMsg);
      w.postMessage({ id, pattern, flags, text, replacement });
    });
};

const RegexTester = () => {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("");
  const [useReplace, setUseReplace] = useState(false);
  const [replacement, setReplacement] = useState("");
  const [result, setResult] = useState<(RegexResult & { timeout?: boolean }) | null>(null);
  const [busy, setBusy] = useState(false);
  const run = useRegexWorker();

  useEffect(() => {
    if (!pattern) {
      setResult(null);
      return;
    }
    let cancelled = false;
    setBusy(true);
    const t = window.setTimeout(async () => {
      const r = await run(pattern, flags, text, useReplace ? replacement : undefined);
      if (!cancelled) {
        setResult(r);
        setBusy(false);
      }
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pattern, flags, text, useReplace, replacement]);

  const toggleFlag = (f: string) => setFlags((cur) => (cur.includes(f) ? cur.replace(f, "") : cur + f));

  const highlighted = useMemo(() => {
    if (!result?.ok || !result.matches.length) return null;
    const out: ReactNode[] = [];
    let pos = 0;
    result.matches.forEach((m, i) => {
      if (m.index < pos) return;
      out.push(text.slice(pos, m.index));
      out.push(
        <mark key={i} className="lab-mark" title={`Match ${i + 1}`}>
          {m.text || "​"}
        </mark>,
      );
      pos = m.end;
    });
    out.push(text.slice(pos));
    return out;
  }, [result, text]);

  return (
    <>
      <div className="lab-panel p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <TextField
            label="Regular expression"
            value={pattern}
            onChange={setPattern}
            placeholder="e.g. \b\d{3}-\d{4}\b"
            className="flex-1"
            inputClassName="text-[14px]"
            error={result && result.ok === false && !("timeout" in result) ? result.error : null}
            hint={<>JavaScript (ECMAScript) syntax, without surrounding slashes. Live — no need to press run.</>}
          />
          <div className="font-mono text-[14px] text-mist-300 md:pb-7">/{flags}</div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Flags">
          {FLAGS.map(({ f, label }) => (
            <button
              key={f}
              type="button"
              aria-pressed={flags.includes(f)}
              onClick={() => toggleFlag(f)}
              className={cn(
                "rounded-lg border px-2.5 py-1 font-mono text-[12px] transition-colors",
                flags.includes(f) ? "border-flare-500/50 bg-flare-500/15 text-flare-200" : "border-white/10 text-mist-300 hover:text-mist-100",
              )}
            >
              {f} <span className="font-sans text-[11px] opacity-70">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ToolInput label="Test string" value={text} onChange={setText} placeholder="Text to search…" rows={14} maxLength={500_000} />
        <ToolOutput
          label={busy ? "Matching…" : result?.ok ? `${result.matches.length}${result.truncated ? "+" : ""} match${result.matches.length === 1 ? "" : "es"}` : "Matches"}
          isEmpty={!result}
          empty="Enter a pattern to see matches highlighted."
          error={result && result.ok === false ? <Notice tone="error">{result.error}</Notice> : undefined}
        >
          {result?.ok && (
            <div className="space-y-3 p-3">
              {result.truncated && <Notice tone="warn">Showing the first 1,000 matches.</Notice>}
              <pre tabIndex={0} className="lab-scroll max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-night-900/60 p-3 font-mono text-[12.5px] leading-[1.7] text-mist-300">
                {highlighted ?? text}
              </pre>
              {result.matches.length > 0 && (
                <div tabIndex={0} className="lab-scroll max-h-72 overflow-auto rounded-xl border border-white/[0.06]">
                  <table className="w-full text-left text-[12.5px]">
                    <thead className="sticky top-0 bg-night-800 font-mono text-[10.5px] uppercase tracking-[0.12em] text-mist-400">
                      <tr>
                        <th className="px-3 py-2">#</th>
                        <th className="px-3 py-2">Index</th>
                        <th className="px-3 py-2">Match</th>
                        <th className="px-3 py-2">Groups</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05] font-mono text-mist-200">
                      {result.matches.slice(0, 200).map((m, i) => (
                        <tr key={i}>
                          <td className="px-3 py-1.5 text-mist-400">{i + 1}</td>
                          <td className="px-3 py-1.5">{m.index}</td>
                          <td className="max-w-[16rem] break-all px-3 py-1.5">{m.text}</td>
                          <td className="px-3 py-1.5">
                            {m.groups.map((g) => (
                              <div key={g.name} className="break-all">
                                <span className="text-flare-300">{g.name}</span>: {g.value ?? <em className="text-mist-400">undefined</em>}
                              </div>
                            ))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </ToolOutput>
      </div>

      <div className="lab-panel p-4">
        <Toggle checked={useReplace} onChange={setUseReplace} label="Replace mode" hint="Supports $1, $<name>, $& and $$." />
        {useReplace && (
          <div className="mt-3 space-y-3">
            <TextField label="Replacement" value={replacement} onChange={setReplacement} placeholder="$<user> at $<domain>" />
            {result?.ok && result.replaced !== undefined && (
              <div className="lab-panel">
                <div className="lab-panel-head">
                  <span className="lab-panel-title">Replaced output</span>
                  <CopyButton value={result.replaced} />
                </div>
                <CodeOutput value={result.replaced} wrap />
              </div>
            )}
          </div>
        )}
      </div>

      <ToolGuide
        steps={[
          "Type a pattern (no surrounding slashes) and toggle flags.",
          "Enter test text — matches highlight live with index and capture groups.",
          "Enable Replace mode to preview String.replace output.",
          "Patterns run in an isolated worker and are stopped after 1.5 s to protect against catastrophic backtracking.",
        ]}
        example={`/${EXAMPLE.pattern}/g\n\n${EXAMPLE.text}`}
        onExample={() => {
          setPattern(EXAMPLE.pattern);
          setFlags("g");
          setText(EXAMPLE.text);
          setUseReplace(true);
          setReplacement(EXAMPLE.replacement);
        }}
      />
    </>
  );
};

export default RegexTester;
