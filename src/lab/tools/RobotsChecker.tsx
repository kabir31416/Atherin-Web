import { useMemo, useState } from "react";
import ToolInput from "../components/ToolInput";
import ToolOutput from "../components/ToolOutput";
import TargetForm from "../components/TargetForm";
import LabError from "../components/LabError";
import { Notice, Segmented, StatusChip, TextField, ToolGuide } from "../components/controls";
import { useLabCheck } from "../hooks/use-lab-check";
import { isAllowed, parseRobots } from "../lib/robots";

interface Resp {
  url: string;
  status: number;
  contentType: string;
  body: string | null;
  truncated: boolean;
  stopped: string | null;
}

const EXAMPLE = `User-agent: *
Disallow: /admin/
Disallow: /*?sessionid=
Allow: /admin/public/

User-agent: GPTBot
Disallow: /

Sitemap: https://example.com/sitemap.xml`;

const BOTS = ["Googlebot", "Bingbot", "GPTBot", "*"];

const RobotsChecker = () => {
  const [source, setSource] = useState<"paste" | "fetch">("paste");
  const [text, setText] = useState("");
  const [site, setSite] = useState("");
  const [agent, setAgent] = useState("Googlebot");
  const [path, setPath] = useState("/");
  const { data, error, loading, run } = useLabCheck<Resp>("robots");

  const content = source === "paste" ? text : data?.body ?? null;
  const parsed = useMemo(() => (content !== null && content !== "" ? parseRobots(content) : null), [content]);
  const verdict = parsed && path ? isAllowed(parsed, agent || "*", path) : null;

  return (
    <>
      <Segmented label="Source" value={source} onChange={setSource} options={[{ value: "paste", label: "Paste robots.txt (local)" }, { value: "fetch", label: "Fetch from site (server)" }]} />
      {source === "fetch" && <TargetForm kind="url" label="Site" placeholder="https://example.com" value={site} onChange={setSite} onSubmit={(v) => run({ url: v })} loading={loading} button="Fetch robots.txt" requireAuth hint="Only /robots.txt at the site's origin is requested." />}

      <div className="grid gap-5 lg:grid-cols-2">
        {source === "paste" ? (
          <ToolInput label="robots.txt" value={text} onChange={setText} rows={16} maxLength={512 * 1024} placeholder={"User-agent: *\nDisallow: /private/"} />
        ) : (
          <ToolOutput label="robots.txt" loading={loading} isEmpty={!data && !error} empty="Fetch a site's robots.txt." error={error ? <LabError error={error} /> : undefined}>
            {data && (
              <div className="space-y-2 p-3">
                <p className="break-all font-mono text-[12px] text-mist-400">
                  {data.status} · {data.url}
                </p>
                {data.stopped && <Notice tone="warn">{data.stopped}</Notice>}
                {data.body === null ? (
                  <Notice tone={data.status >= 500 ? "warn" : "info"}>
                    {data.status >= 400 && data.status < 500 ? `HTTP ${data.status}: crawlers treat a missing robots.txt as “allow everything”.` : data.status >= 500 ? `HTTP ${data.status}: Google treats server errors as “disallow everything” until robots.txt is reachable.` : "No content returned."}
                  </Notice>
                ) : (
                  <pre tabIndex={0} className="lab-scroll max-h-[420px] overflow-auto rounded-xl bg-night-900/60 p-3 font-mono text-[12px] text-mist-200">{data.body}</pre>
                )}
                {data.truncated && <Notice tone="warn">File exceeds 512 KB; Google ignores content beyond 500 KiB.</Notice>}
              </div>
            )}
          </ToolOutput>
        )}

        <div className="space-y-5">
          <div className="lab-panel space-y-3 p-4">
            <h2 className="lab-panel-title">Test a URL</h2>
            <div className="flex flex-wrap gap-1.5">
              {BOTS.map((b) => (
                <button key={b} type="button" onClick={() => setAgent(b)} aria-pressed={agent === b} className={`rounded-lg border px-2.5 py-1 font-mono text-[12px] ${agent === b ? "border-flare-500/50 bg-flare-500/15 text-flare-200" : "border-white/10 text-mist-300"}`}>
                  {b}
                </button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="User-agent" value={agent} onChange={setAgent} maxLength={100} />
              <TextField label="Path or URL" value={path} onChange={setPath} placeholder="/admin/page?x=1" />
            </div>
            {verdict ? (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.06] bg-night-900/60 px-3.5 py-3 text-[13px]">
                <StatusChip status={verdict.allowed ? "pass" : "fail"}>{verdict.allowed ? "allowed" : "blocked"}</StatusChip>
                <span className="text-mist-300">
                  {verdict.rule ? (
                    <>
                      by <span className="font-mono text-mist-100">{verdict.rule.type === "allow" ? "Allow" : "Disallow"}: {verdict.rule.path}</span> (line {verdict.rule.line}) in group “{verdict.agent}”
                    </>
                  ) : verdict.agent ? (
                    <>no matching rule in group “{verdict.agent}”</>
                  ) : (
                    <>no group applies to this user-agent</>
                  )}
                </span>
              </div>
            ) : (
              <p className="text-[12.5px] text-mist-400">Provide robots.txt content to test paths.</p>
            )}
          </div>

          {parsed && (
            <section className="lab-panel" aria-label="Parsed rules">
              <div className="lab-panel-head">
                <h2 className="lab-panel-title">Parsed</h2>
                <span className="font-mono text-[11px] text-mist-400">
                  {parsed.groups.length} groups · {parsed.sitemaps.length} sitemaps
                </span>
              </div>
              <div className="space-y-3 p-3.5 text-[12.5px]">
                {parsed.groups.map((g, i) => (
                  <div key={i}>
                    <p className="font-mono text-flare-300">User-agent: {g.agents.join(", ")}</p>
                    <ul className="ml-3 font-mono text-mist-300">
                      {g.rules.map((r) => (
                        <li key={r.line}>
                          {r.type === "allow" ? "Allow" : "Disallow"}: {r.path || <em className="text-mist-400">(empty — allows all)</em>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {parsed.sitemaps.map((s) => (
                  <p key={s} className="break-all font-mono text-mist-300">
                    Sitemap: {s}
                  </p>
                ))}
                {parsed.issues.length > 0 && (
                  <ul className="space-y-1 border-t border-white/[0.05] pt-3">
                    {parsed.issues.slice(0, 30).map((is, i) => (
                      <li key={i} className="flex gap-2 text-amber-200">
                        <span className="font-mono text-mist-400">L{is.line}</span> {is.message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
      <ToolGuide
        steps={["Paste robots.txt (processed locally) or fetch it from a site you're authorised to test.", "Pick a crawler user-agent and a path to see whether it's allowed and which rule decides.", "Matching follows RFC 9309: the most specific (longest) rule wins; Allow wins ties."]}
        example={EXAMPLE}
        onExample={() => {
          setSource("paste");
          setText(EXAMPLE);
          setPath("/admin/public/info");
        }}
      />
    </>
  );
};

export default RobotsChecker;
