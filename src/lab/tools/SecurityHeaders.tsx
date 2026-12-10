import { useMemo, useState } from "react";
import ToolOutput from "../components/ToolOutput";
import TargetForm from "../components/TargetForm";
import LabError from "../components/LabError";
import CopyButton from "../components/CopyButton";
import { Notice, StatusChip, ToolGuide } from "../components/controls";
import { useLabCheck } from "../hooks/use-lab-check";
import { analyzeSecurityHeaders } from "../lib/headers";
import { cn } from "@/lib/utils";

interface Hop {
  url: string;
  status: number;
  location?: string;
}
interface Resp {
  chain: Hop[];
  stopped: string | null;
  final: { url: string; status: number; headers: Record<string, string | string[]>; https: boolean };
}

const gradeColor = (g: string) => (g.startsWith("A") ? "text-emerald-300 border-emerald-400/30" : g === "B" ? "text-lime-300 border-lime-400/30" : g === "C" ? "text-amber-300 border-amber-400/30" : "text-red-300 border-red-400/30");

const SecurityHeaders = () => {
  const [url, setUrl] = useState("");
  const { data, error, loading, run } = useLabCheck<Resp>("headers");
  const report = useMemo(() => (data ? analyzeSecurityHeaders(data.final.headers, data.final.https) : null), [data]);
  const raw = data ? Object.entries(data.final.headers).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join("\n" + k + ": ") : v}`).join("\n") : "";

  return (
    <>
      <TargetForm kind="url" label="URL" placeholder="https://example.com" value={url} onChange={setUrl} onSubmit={(v) => run({ url: v })} loading={loading} button="Scan headers" requireAuth />
      <ToolOutput label="Report" loading={loading} isEmpty={!data && !error} empty="Enter a URL to grade its HTTP security headers." error={error ? <LabError error={error} /> : undefined}>
        {data && report && (
          <div className="space-y-4 p-3.5">
            <div className="flex flex-wrap items-center gap-5">
              <div className={cn("grid h-20 w-20 place-items-center rounded-2xl border bg-night-900/70 font-display text-4xl font-semibold", gradeColor(report.grade))} aria-label={`Grade ${report.grade}`}>
                {report.grade}
              </div>
              <div className="min-w-0 text-[13px] text-mist-300">
                <p className="text-mist-100">Score {report.score}/100</p>
                <p className="break-all font-mono text-[12px]">
                  {data.final.status} · {data.final.url}
                </p>
                {data.chain.length > 1 && <p className="text-[12px]">Followed {data.chain.length - 1} redirect(s).</p>}
              </div>
            </div>
            {data.stopped && <Notice tone="warn">{data.stopped}</Notice>}
            <ul className="divide-y divide-white/[0.05] rounded-xl border border-white/[0.06]">
              {report.checks.map((c, i) => (
                <li key={i} className="grid gap-1 px-3.5 py-2.5 sm:grid-cols-[minmax(0,220px)_1fr_auto] sm:items-start sm:gap-4">
                  <span className="font-mono text-[12.5px] text-mist-100">{c.header}</span>
                  <span className="min-w-0 text-[12.5px] text-mist-300">
                    {c.message}
                    {c.value && <span className="mt-0.5 block break-all font-mono text-[11.5px] text-mist-400">{c.value.length > 300 ? `${c.value.slice(0, 300)}…` : c.value}</span>}
                  </span>
                  <StatusChip status={c.status}>{c.status}</StatusChip>
                </li>
              ))}
            </ul>
            <details className="rounded-xl border border-white/[0.06]">
              <summary className="cursor-pointer px-3.5 py-2.5 text-[13px] text-mist-200">Raw response headers (cookie values redacted)</summary>
              <div className="flex justify-end px-2">
                <CopyButton value={raw} />
              </div>
              <pre tabIndex={0} className="lab-scroll max-h-80 overflow-auto whitespace-pre-wrap break-all px-3.5 pb-3 font-mono text-[12px] text-mist-300">{raw}</pre>
            </details>
          </div>
        )}
      </ToolOutput>
      <ToolGuide
        steps={["Enter a URL on a site you own or are authorised to test.", "The Lab API sends one GET request (following up to 6 redirects) and reads only the response headers.", "Fix failing items first: HSTS, CSP, X-Content-Type-Options and clickjacking protection carry the most weight."]}
        notes="Grades are a heuristic based on widely-recommended headers; they don't replace a security assessment."
      />
    </>
  );
};

export default SecurityHeaders;
