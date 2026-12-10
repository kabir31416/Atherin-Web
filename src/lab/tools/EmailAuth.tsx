import { useState } from "react";
import ToolOutput from "../components/ToolOutput";
import TargetForm from "../components/TargetForm";
import LabError from "../components/LabError";
import CopyButton from "../components/CopyButton";
import { Notice, StatusChip, TextField, ToolGuide } from "../components/controls";
import { useLabCheck } from "../hooks/use-lab-check";
import { parseDkim, parseDmarc, parseSpf, type Finding } from "../lib/email-auth";

interface SpfNode {
  domain: string;
  records: string[];
  children: SpfNode[];
  error?: string;
}
interface Resp {
  domain: string;
  spf: SpfNode;
  spfLookups: number;
  dmarc: { records: string[]; all: string[] };
  mx: { exchange: string; priority: number }[];
  dkim: { selector: string; records: string[] }[];
  dkimProbed: boolean;
}

const chip = (l: Finding["level"]) => (l === "error" ? "fail" : l);

const Findings = ({ items }: { items: Finding[] }) => (
  <ul className="space-y-1.5">
    {items.map((f, i) => (
      <li key={i} className="flex items-start gap-2 text-[12.5px] text-mist-200">
        <StatusChip status={chip(f.level)}>{f.level}</StatusChip>
        <span>{f.message}</span>
      </li>
    ))}
  </ul>
);

const Tree = ({ node, depth = 0 }: { node: SpfNode; depth?: number }) => (
  <li className={depth ? "ml-4 border-l border-white/[0.08] pl-3" : ""}>
    <p className="font-mono text-[12.5px] text-mist-100">{node.domain}</p>
    {node.error && <p className="text-[12px] text-amber-300">{node.error}</p>}
    {node.records.map((r) => (
      <p key={r} className="break-all font-mono text-[11.5px] text-mist-400">
        {r}
      </p>
    ))}
    {node.children.length > 0 && <ul className="mt-1 space-y-1">{node.children.map((c, i) => <Tree key={`${c.domain}-${i}`} node={c} depth={depth + 1} />)}</ul>}
  </li>
);

const Card = ({ title, status, children, copy }: { title: string; status: "pass" | "warn" | "fail"; children: React.ReactNode; copy?: string }) => (
  <section className="lab-panel" aria-label={title}>
    <div className="lab-panel-head">
      <h2 className="lab-panel-title">{title}</h2>
      <div className="flex items-center gap-1">
        {copy && <CopyButton value={copy} />}
        <StatusChip status={status}>{status === "pass" ? "ok" : status === "warn" ? "review" : "missing"}</StatusChip>
      </div>
    </div>
    <div className="space-y-3 p-3.5">{children}</div>
  </section>
);

const worst = (f: Finding[]) => (f.some((x) => x.level === "error") ? "fail" : f.some((x) => x.level === "warn") ? "warn" : "pass");

const EmailAuth = () => {
  const [domain, setDomain] = useState("");
  const [selectors, setSelectors] = useState("");
  const { data, error, loading, run } = useLabCheck<Resp>("email-auth");

  const spfRecs = data?.spf.records ?? [];
  const spf = spfRecs.length === 1 ? parseSpf(spfRecs[0]) : null;
  const spfFindings: Finding[] = spf ? [...spf.findings] : [];
  if (data && spfRecs.length > 1) spfFindings.push({ level: "error", message: `${spfRecs.length} SPF records found — exactly one is allowed (permerror).` });
  if (data && spf) spfFindings.push(data.spfLookups > 10 ? { level: "error", message: `${data.spfLookups} DNS-querying terms across includes — exceeds the limit of 10 (permerror).` } : { level: data.spfLookups > 8 ? "warn" : "pass", message: `${data.spfLookups}/10 DNS lookups used.` });
  const dmarc = data?.dmarc.records[0] ? parseDmarc(data.dmarc.records[0]) : null;

  return (
    <>
      <TargetForm
        kind="domain"
        label="Email domain"
        placeholder="example.com"
        value={domain}
        onChange={setDomain}
        loading={loading}
        button="Check"
        onSubmit={(v) =>
          run({
            domain: v,
            selectors: selectors
              .split(/[\s,]+/)
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 5),
          })
        }
      >
        <TextField label="DKIM selectors (optional)" value={selectors} onChange={setSelectors} placeholder="google, selector1" hint="Comma-separated, up to 5. Leave empty to probe common selectors." maxLength={200} />
      </TargetForm>

      {(loading || error || !data) && (
        <ToolOutput label="Results" loading={loading} isEmpty={!error} empty="Enter a domain to analyse its SPF, DKIM and DMARC records." error={error ? <LabError error={error} /> : undefined} />
      )}

      {data && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title="SPF" status={spfRecs.length ? worst(spfFindings) : "fail"} copy={spfRecs[0]}>
            {spfRecs.length ? (
              <>
                <Findings items={spfFindings} />
                <div>
                  <p className="lab-panel-title mb-2">Include tree</p>
                  <ul tabIndex={0} className="lab-scroll max-h-72 space-y-1 overflow-auto">
                    <Tree node={data.spf} />
                  </ul>
                </div>
              </>
            ) : (
              <Notice tone="error">No SPF record (v=spf1) — anyone can send mail claiming to be {data.domain}.</Notice>
            )}
          </Card>
          <Card title="DMARC" status={dmarc ? worst(dmarc.findings) : "fail"} copy={data.dmarc.records[0]}>
            {dmarc ? (
              <>
                <p className="break-all font-mono text-[12px] text-mist-300">{dmarc.raw}</p>
                <Findings items={dmarc.findings} />
              </>
            ) : (
              <Notice tone="error">No DMARC record at _dmarc.{data.domain}. Start with “v=DMARC1; p=none; rua=mailto:…” and move to quarantine/reject.</Notice>
            )}
            {data.dmarc.records.length > 1 && <Notice tone="error">Multiple DMARC records — receivers will ignore DMARC.</Notice>}
          </Card>
          <Card title="DKIM" status={data.dkim.length ? worst(data.dkim.flatMap((d) => d.records.flatMap((r) => parseDkim(r).findings))) : "warn"}>
            {data.dkim.length ? (
              data.dkim.map((d) => (
                <div key={d.selector} className="space-y-2 rounded-xl border border-white/[0.06] p-3">
                  <p className="font-mono text-[12.5px] text-mist-100">
                    {d.selector}._domainkey.{data.domain}
                  </p>
                  {d.records.length ? d.records.map((r, i) => <Findings key={i} items={parseDkim(r).findings} />) : <p className="text-[12.5px] text-amber-300">No DKIM key at this selector.</p>}
                </div>
              ))
            ) : (
              <Notice tone="info">{data.dkimProbed ? "No key found at common selectors. DKIM selectors can't be enumerated — enter the selector from a message's DKIM-Signature header (s=)." : "No DKIM keys found."}</Notice>
            )}
          </Card>
          <Card title="MX" status={data.mx.length ? "pass" : "warn"}>
            {data.mx.length ? (
              <ul className="space-y-1 font-mono text-[12.5px] text-mist-100">
                {data.mx.map((m) => (
                  <li key={`${m.priority}-${m.exchange}`}>
                    <span className="text-mist-400">{m.priority}</span> {m.exchange || "(null MX — domain accepts no mail)"}
                  </li>
                ))}
              </ul>
            ) : (
              <Notice tone="info">No MX records — mail falls back to the A record, or the domain doesn't receive email.</Notice>
            )}
          </Card>
        </div>
      )}
      <ToolGuide
        steps={["Enter the domain used in From: addresses.", "Optionally add DKIM selectors (find s= in a message's DKIM-Signature header).", "Review SPF lookup count, DMARC policy strength and DKIM key sizes."]}
        notes="Only DNS records are queried (via public resolvers). No email is sent and mail servers are not contacted."
        example="atherin.cc"
        onExample={() => setDomain("atherin.cc")}
      />
    </>
  );
};

export default EmailAuth;
