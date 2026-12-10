import { useEffect, useState } from "react";
import type { ZxcvbnResult } from "@zxcvbn-ts/core";
import ToolOutput from "../components/ToolOutput";
import { Notice, Stat, StatusChip, ToolGuide } from "../components/controls";
import { composition, loadStrengthChecker, SCORE_LABELS } from "../lib/strength";
import { cn } from "@/lib/utils";

const BAR = ["bg-red-400", "bg-flare-500", "bg-amber-300", "bg-emerald-400", "bg-emerald-300"];

const PasswordStrength = () => {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [checker, setChecker] = useState<Awaited<ReturnType<typeof loadStrengthChecker>> | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [result, setResult] = useState<ZxcvbnResult | null>(null);

  useEffect(() => {
    loadStrengthChecker().then(setChecker, () => setLoadError(true));
  }, []);

  useEffect(() => {
    if (!checker || !pw) {
      setResult(null);
      return;
    }
    const t = window.setTimeout(() => setResult(checker.check(pw.slice(0, 256))), 120);
    return () => window.clearTimeout(t);
  }, [pw, checker]);

  const comp = composition(pw);

  return (
    <>
      <Notice tone="info">Analysis runs entirely in your browser using zxcvbn-ts dictionaries. Your password is never transmitted, logged or stored — not even a hash of it.</Notice>
      <div className="lab-panel p-4">
        <label htmlFor="pw-input" className="lab-label">
          Password to analyse
        </label>
        <div className="flex gap-2">
          <input
            id="pw-input"
            type={show ? "text" : "password"}
            value={pw}
            onChange={(e) => setPw(e.target.value.slice(0, 256))}
            autoComplete="off"
            spellCheck={false}
            data-1p-ignore
            data-lpignore
            placeholder="Type a password"
            className="lab-input h-12 text-[15px]"
          />
          <button type="button" className="lab-btn-ghost h-12 border-white/10 px-4" onClick={() => setShow((s) => !s)} aria-pressed={show}>
            {show ? "Hide" : "Show"}
          </button>
        </div>
        {!checker && !loadError && <p className="lab-hint">Loading dictionaries…</p>}
        {loadError && <p className="mt-2 text-[12.5px] text-red-300">Couldn't load the strength dictionaries. Reload to try again.</p>}
        <div className="mt-4 grid grid-cols-5 gap-1.5" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={cn("h-1.5 rounded-full bg-night-600 transition-colors duration-300", result && i <= result.score && BAR[result.score])} />
          ))}
        </div>
        <p className="mt-2 text-[13px] text-mist-200" aria-live="polite">
          {result ? (
            <>
              Score {result.score}/4 · <span className="font-medium text-mist-100">{SCORE_LABELS[result.score]}</span>
            </>
          ) : (
            " "
          )}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ToolOutput label="Estimated time to crack" isEmpty={!result} empty="Start typing to see an estimate.">
          {result && (
            <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
              <Stat mono={false} label="Online, throttled (100/h)" value={result.crackTimes.onlineThrottlingXPerHour.display} />
              <Stat mono={false} label="Online, unthrottled (10/s)" value={result.crackTimes.onlineNoThrottlingXPerSecond.display} />
              <Stat mono={false} label="Offline, slow hash (10k/s)" value={result.crackTimes.offlineSlowHashingXPerSecond.display} />
              <Stat mono={false} label="Offline, fast hash (10B/s)" value={result.crackTimes.offlineFastHashingXPerSecond.display} />
              <Stat label="Guesses (log10)" value={result.guessesLog10.toFixed(2)} />
              <Stat label="Length" value={comp.length} />
            </div>
          )}
        </ToolOutput>
        <ToolOutput label="Feedback" isEmpty={!result} empty="Suggestions appear here.">
          {result && (
            <div className="space-y-3 p-3.5 text-[13px]">
              {result.feedback.warning && <Notice tone="warn">{result.feedback.warning}</Notice>}
              {result.feedback.suggestions.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5 text-mist-200">
                  {result.feedback.suggestions.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              ) : (
                !result.feedback.warning && <Notice tone="success">No obvious weaknesses detected.</Notice>
              )}
              <div className="flex flex-wrap gap-1.5">
                {(["lower", "upper", "digits", "symbols", "unicode"] as const).map((k) => (
                  <StatusChip key={k} status={comp[k] ? "pass" : "info"}>
                    {k}
                  </StatusChip>
                ))}
              </div>
              <div>
                <p className="lab-panel-title mb-1.5">Detected patterns</p>
                <ul className="space-y-1 font-mono text-[12px] text-mist-300">
                  {result.sequence.map((m, i) => (
                    <li key={i}>
                      <span className="text-flare-300">{m.pattern}</span> · {show ? `“${m.token}”` : `${[...m.token].length} chars`}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </ToolOutput>
      </div>
      <ToolGuide
        steps={["Type or paste a password — analysis updates as you type.", "zxcvbn detects dictionary words, names, keyboard patterns, dates, repeats and l33t substitutions.", "Aim for score 3–4; a long passphrase of random words beats short complex strings."]}
        notes="Breach-database lookups (e.g. Have I Been Pwned) are intentionally not performed, so nothing derived from your password leaves the browser."
      />
    </>
  );
};

export default PasswordStrength;
