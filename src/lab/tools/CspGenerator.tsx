import { useMemo, useState } from "react";
import ToolOutput, { CodeOutput } from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import { Notice, Segmented, StatusChip, TextField, Toggle, ToolGuide } from "../components/controls";
import { ALL_DIRECTIVES, auditCsp, buildCsp, KEYWORDS, parseCsp, type CspPolicy, type Directive } from "../lib/csp";
import { cn } from "@/lib/utils";

const STRICT: CspPolicy = {
  "default-src": ["'self'"],
  "script-src": ["'self'"],
  "style-src": ["'self'"],
  "img-src": ["'self'", "data:"],
  "font-src": ["'self'"],
  "connect-src": ["'self'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
  upgradeInsecureRequests: true,
};

const HINTS: Partial<Record<Directive, string>> = {
  "default-src": "Fallback for other fetch directives",
  "script-src": "JavaScript sources",
  "style-src": "Stylesheets",
  "img-src": "Images",
  "connect-src": "fetch / XHR / WebSocket",
  "frame-ancestors": "Who may embed this page",
  "object-src": "Plugins (<object>, <embed>)",
};

const CspGenerator = () => {
  const [policy, setPolicy] = useState<CspPolicy>(STRICT);
  const [output, setOutput] = useState<"header" | "meta" | "nginx" | "apache">("header");
  const [reportOnly, setReportOnly] = useState(false);
  const [importText, setImportText] = useState("");
  const [drafts, setDrafts] = useState<Partial<Record<Directive, string>>>({});

  const value = buildCsp(policy);
  const findings = useMemo(() => auditCsp(policy), [policy]);
  const headerName = reportOnly ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy";
  const snippet =
    output === "header"
      ? `${headerName}: ${value}`
      : output === "meta"
        ? `<meta http-equiv="Content-Security-Policy" content="${value.replace(/; ?frame-ancestors[^;]*/, "").replace(/"/g, "&quot;")}">`
        : output === "nginx"
          ? `add_header ${headerName} "${value}" always;`
          : `Header always set ${headerName} "${value}"`;

  const toggleKw = (d: Directive, kw: string) =>
    setPolicy((p) => {
      const cur = p[d] ?? [];
      let next = cur.includes(kw) ? cur.filter((x) => x !== kw) : [...cur.filter((x) => (kw === "'none'" ? false : x !== "'none'")), kw];
      if (!next.length) next = [];
      return { ...p, [d]: next.length ? next : undefined };
    });

  const addSource = (d: Directive) => {
    const raw = (drafts[d] ?? "").trim();
    if (!raw) return;
    const parts = raw.split(/\s+/).map((s) => s.replace(/[;,]/g, "")).filter(Boolean);
    setPolicy((p) => ({ ...p, [d]: Array.from(new Set([...(p[d] ?? []).filter((x) => x !== "'none'"), ...parts])) }));
    setDrafts((x) => ({ ...x, [d]: "" }));
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="lab-btn-ghost border-white/10" onClick={() => setPolicy(STRICT)}>
          Strict baseline
        </button>
        <button type="button" className="lab-btn-ghost border-white/10" onClick={() => setPolicy({})}>
          Clear all
        </button>
        <Toggle checked={!!policy.upgradeInsecureRequests} onChange={(v) => setPolicy((p) => ({ ...p, upgradeInsecureRequests: v }))} label="upgrade-insecure-requests" />
        <Toggle checked={reportOnly} onChange={setReportOnly} label="Report-Only header" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <div className="lab-panel divide-y divide-white/[0.05]">
          {ALL_DIRECTIVES.map((d) => {
            const list = policy[d] ?? [];
            return (
              <div key={d} className="p-3.5">
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-[13px] text-mist-100">{d}</span>
                  {HINTS[d] && <span className="text-[11.5px] text-mist-400">{HINTS[d]}</span>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {KEYWORDS.filter((k) => d !== "frame-ancestors" || ["'self'", "'none'", "https:"].includes(k)).map((k) => (
                    <button key={k} type="button" aria-pressed={list.includes(k)} onClick={() => toggleKw(d, k)} className={cn("rounded-md border px-2 py-0.5 font-mono text-[11.5px] transition-colors", list.includes(k) ? (/unsafe/.test(k) ? "border-red-400/40 bg-red-400/15 text-red-200" : "border-flare-500/50 bg-flare-500/15 text-flare-200") : "border-white/10 text-mist-400 hover:text-mist-100")}>
                      {k}
                    </button>
                  ))}
                </div>
                {list.filter((x) => !(KEYWORDS as readonly string[]).includes(x)).length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {list
                      .filter((x) => !(KEYWORDS as readonly string[]).includes(x))
                      .map((src) => (
                        <button key={src} type="button" onClick={() => setPolicy((p) => ({ ...p, [d]: (p[d] ?? []).filter((x) => x !== src) }))} className="rounded-md border border-white/15 bg-white/[0.04] px-2 py-0.5 font-mono text-[11.5px] text-mist-200 hover:border-red-400/40" aria-label={`Remove ${src}`}>
                          {src} ×
                        </button>
                      ))}
                  </div>
                )}
                <div className="mt-2 flex gap-2">
                  <input
                    value={drafts[d] ?? ""}
                    onChange={(e) => setDrafts((x) => ({ ...x, [d]: e.target.value.slice(0, 300) }))}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSource(d))}
                    placeholder="https://cdn.example.com  'sha256-…'"
                    aria-label={`Add source to ${d}`}
                    className="lab-input h-8 text-[12px]"
                    spellCheck={false}
                  />
                  <button type="button" className="lab-btn-ghost border-white/10" onClick={() => addSource(d)}>
                    Add
                  </button>
                </div>
              </div>
            );
          })}
          <div className="p-3.5">
            <TextField label="report-uri (optional)" value={policy.reportUri ?? ""} onChange={(v) => setPolicy((p) => ({ ...p, reportUri: v.trim() || undefined }))} placeholder="https://example.com/csp-reports" />
          </div>
        </div>

        <div className="space-y-5 xl:sticky xl:top-24 xl:self-start">
          <ToolOutput label="Policy" actions={<CopyButton value={snippet} />}>
            <div className="p-3">
              <Segmented label="Output format" size="sm" value={output} onChange={setOutput} options={[{ value: "header", label: "HTTP header" }, { value: "meta", label: "<meta>" }, { value: "nginx", label: "nginx" }, { value: "apache", label: "Apache" }]} />
            </div>
            <CodeOutput value={value ? snippet : "(empty policy)"} wrap />
            {output === "meta" && <Notice tone="info" className="m-3">frame-ancestors, report-uri and sandbox are ignored in &lt;meta&gt; policies, so frame-ancestors is omitted.</Notice>}
          </ToolOutput>
          <section className="lab-panel" aria-label="Policy review">
            <div className="lab-panel-head">
              <h2 className="lab-panel-title">Review</h2>
              <span className="font-mono text-[11px] text-mist-400">{findings.length} notes</span>
            </div>
            {findings.length ? (
              <ul className="divide-y divide-white/[0.05]">
                {findings.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5 px-3.5 py-2.5 text-[12.5px] text-mist-200">
                    <StatusChip status={f.level === "error" ? "fail" : f.level}>{f.level}</StatusChip>
                    <span>{f.message}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <Notice tone="success" className="m-3">No issues found.</Notice>
            )}
          </section>
          <div className="lab-panel space-y-2 p-3.5">
            <label htmlFor="csp-import" className="lab-label">
              Import an existing policy
            </label>
            <textarea id="csp-import" value={importText} onChange={(e) => setImportText(e.target.value.slice(0, 8000))} rows={3} className="lab-input h-auto resize-y py-2 text-[12px]" placeholder="default-src 'self'; script-src 'self' https://cdn…" />
            <button type="button" className="lab-btn-ghost border-white/10" disabled={!importText.trim()} onClick={() => setPolicy(parseCsp(importText.replace(/^content-security-policy(-report-only)?:\s*/i, "")))}>
              Import &amp; review
            </button>
          </div>
        </div>
      </div>
      <ToolGuide steps={["Start from the strict baseline and add only the sources your site needs.", "Unsafe keywords are highlighted in red; the review panel explains risks.", "Copy the policy as an HTTP header, <meta> tag or server config.", "Deploy as Report-Only first, watch for violations, then enforce."]} notes="Prefer nonces or hashes with 'strict-dynamic' over host allow-lists for scripts." />
    </>
  );
};

export default CspGenerator;
