import { useState } from "react";
import { ArrowDown } from "lucide-react";
import ToolOutput from "../components/ToolOutput";
import TargetForm from "../components/TargetForm";
import LabError from "../components/LabError";
import CopyButton from "../components/CopyButton";
import { Notice, StatusChip, ToolGuide } from "../components/controls";
import { useLabCheck } from "../hooks/use-lab-check";

interface Hop {
  url: string;
  status: number;
  statusText: string;
  location?: string;
  ms: number;
  address: string;
  server?: string;
  hsts?: string;
}
interface Resp {
  chain: Hop[];
  stopped: string | null;
}

const kind = (s: number) => (s >= 200 && s < 300 ? "pass" : s >= 300 && s < 400 ? "info" : s >= 400 ? "fail" : "warn");
const LABEL: Record<number, string> = { 301: "Permanent", 302: "Temporary", 303: "See other", 307: "Temporary (method kept)", 308: "Permanent (method kept)" };

const RedirectChecker = () => {
  const [url, setUrl] = useState("");
  const { data, error, loading, run } = useLabCheck<Resp>("redirects");
  const final = data?.chain[data.chain.length - 1];
  const tips: string[] = [];
  if (data) {
    const redirects = data.chain.filter((h) => h.status >= 300 && h.status < 400);
    if (redirects.length > 1) tips.push(`${redirects.length} redirects in a row — link directly to the final URL to save round-trips.`);
    if (redirects.some((h) => h.status === 302 || h.status === 307)) tips.push("Temporary redirects (302/307) don't pass ranking signals as reliably as 301/308 for permanent moves.");
    if (data.chain.some((h, i) => i > 0 && h.url.startsWith("http:") && data.chain[i - 1].url.startsWith("https:"))) tips.push("Chain downgrades from HTTPS to HTTP.");
    if (data.chain[0]?.url.startsWith("http:") && final?.url.startsWith("https:") && !final.hsts) tips.push("HTTP → HTTPS redirect without HSTS on the final response; add Strict-Transport-Security.");
  }
  const text = data?.chain.map((h) => `${h.status} ${h.url}${h.location ? ` → ${h.location}` : ""}`).join("\n") ?? "";

  return (
    <>
      <TargetForm kind="url" label="URL" placeholder="http://example.com/old-page" value={url} onChange={setUrl} onSubmit={(v) => run({ url: v })} loading={loading} button="Trace redirects" requireAuth hint="Tip: start from http:// to see the HTTPS upgrade." />
      <ToolOutput label={data ? `${data.chain.length} hop${data.chain.length > 1 ? "s" : ""}` : "Redirect chain"} loading={loading} isEmpty={!data && !error} empty="Enter a URL to follow its redirect chain." error={error ? <LabError error={error} /> : undefined} actions={<CopyButton value={text} />}>
        {data && (
          <div className="space-y-3 p-3.5">
            <ol className="space-y-1">
              {data.chain.map((h, i) => (
                <li key={i}>
                  <div className="rounded-xl border border-white/[0.06] bg-night-900/50 px-3.5 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusChip status={kind(h.status)}>{h.status}</StatusChip>
                      <span className="text-[12px] text-mist-400">{LABEL[h.status] ?? h.statusText}</span>
                      <span className="ml-auto font-mono text-[11px] text-mist-400">
                        {h.ms} ms · {h.address}
                      </span>
                    </div>
                    <p className="mt-1.5 break-all font-mono text-[12.5px] text-mist-100">{h.url}</p>
                    {h.server && <p className="mt-0.5 text-[11.5px] text-mist-400">server: {h.server}</p>}
                  </div>
                  {i < data.chain.length - 1 && <ArrowDown className="mx-auto my-1 h-4 w-4 text-mist-500" aria-hidden="true" />}
                </li>
              ))}
            </ol>
            {data.stopped && <Notice tone="warn">{data.stopped}</Notice>}
            {tips.map((t) => (
              <Notice key={t} tone="info">{t}</Notice>
            ))}
            {!tips.length && !data.stopped && final && final.status < 300 && <Notice tone="success">Clean chain.</Notice>}
          </div>
        )}
      </ToolOutput>
      <ToolGuide
        steps={["Enter the starting URL.", "Each hop is requested in turn (max 10); every redirect target is re-validated before it's followed.", "Review status codes, timings and any loops, downgrades or long chains."]}
        notes="Redirects to private, internal or non-standard-port destinations are not followed."
      />
    </>
  );
};

export default RedirectChecker;
