import { useState } from "react";
import ToolOutput from "../components/ToolOutput";
import TargetForm from "../components/TargetForm";
import LabError from "../components/LabError";
import CopyButton from "../components/CopyButton";
import { Notice, ToolGuide } from "../components/controls";
import { useLabCheck } from "../hooks/use-lab-check";
import { cn } from "@/lib/utils";

const TYPES = ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "CAA"] as const;
type T = (typeof TYPES)[number];

interface DnsResponse {
  name: string;
  nxdomain: boolean;
  results: Record<T, { records: unknown[]; error?: string }>;
}

const fmt = (type: T, r: unknown): string => {
  const o = r as Record<string, unknown>;
  switch (type) {
    case "A":
    case "AAAA":
      return typeof r === "string" ? r : `${o.address}  (TTL ${o.ttl}s)`;
    case "MX":
      return `${o.priority}  ${o.exchange}`;
    case "SOA":
      return `primary ${o.nsname} · admin ${o.hostmaster} · serial ${o.serial} · refresh ${o.refresh} · retry ${o.retry} · expire ${o.expire} · min TTL ${o.minttl}`;
    case "CAA":
      return `${o.critical} ${Object.keys(o).find((k) => k !== "critical")} "${Object.entries(o).find(([k]) => k !== "critical")?.[1]}"`;
    default:
      return String(r);
  }
};

const DnsLookup = () => {
  const [name, setName] = useState("");
  const [types, setTypes] = useState<T[]>([...TYPES]);
  const { data, error, loading, run } = useLabCheck<DnsResponse>("dns");
  const toggle = (t: T) => setTypes((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));
  const text = data
    ? TYPES.filter((t) => data.results[t])
        .flatMap((t) => data.results[t].records.map((r) => `${t}\t${fmt(t, r)}`))
        .join("\n")
    : "";

  return (
    <>
      <TargetForm kind="domain" label="Domain" placeholder="example.com" value={name} onChange={setName} onSubmit={(v) => run({ name: v, types })} loading={loading} button="Look up">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Record types">
          {TYPES.map((t) => (
            <button key={t} type="button" aria-pressed={types.includes(t)} onClick={() => toggle(t)} className={cn("rounded-lg border px-2.5 py-1 font-mono text-[12px] transition-colors", types.includes(t) ? "border-flare-500/50 bg-flare-500/15 text-flare-200" : "border-white/10 text-mist-300 hover:text-mist-100")}>
              {t}
            </button>
          ))}
        </div>
      </TargetForm>
      <ToolOutput label={data ? `Records for ${data.name}` : "Records"} loading={loading} isEmpty={!data && !error} empty="Enter a domain to query its DNS records." error={error ? <LabError error={error} /> : undefined} actions={<CopyButton value={text} label="Copy all" />}>
        {data && (
          <div className="divide-y divide-white/[0.05]">
            {data.nxdomain && <Notice tone="error" className="m-3">NXDOMAIN — this domain doesn't exist in DNS.</Notice>}
            {TYPES.filter((t) => data.results[t]).map((t) => {
              const { records, error: err } = data.results[t];
              return (
                <div key={t} className="grid gap-2 px-3.5 py-3 sm:grid-cols-[80px_1fr]">
                  <span className="font-mono text-[12px] text-flare-300">{t}</span>
                  <div className="min-w-0 space-y-1 font-mono text-[12.5px] text-mist-100">
                    {err ? <p className="text-amber-300">{err}</p> : records.length ? records.map((r, i) => <p key={i} className="break-all">{fmt(t, r)}</p>) : <p className="text-mist-400">No records</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ToolOutput>
      <ToolGuide
        steps={["Enter a domain (a pasted URL works too).", "Choose record types — all common types are selected by default.", "Queries go to public recursive resolvers from the Lab API; the target's own servers are not contacted directly."]}
        example="atherin.cc"
        onExample={() => setName("atherin.cc")}
      />
    </>
  );
};

export default DnsLookup;
