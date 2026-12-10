import { useMemo, useState } from "react";
import ToolInput from "../components/ToolInput";
import ToolOutput from "../components/ToolOutput";
import TargetForm from "../components/TargetForm";
import LabError from "../components/LabError";
import { KeyValue, Notice, RunButton, Segmented, StatusChip, ToolGuide } from "../components/controls";
import { useLabCheck } from "../hooks/use-lab-check";
import { extractMeta, type MetaReport } from "../lib/meta";

interface Resp {
  url: string;
  status: number;
  head: string;
  htmlTag: string;
  headFound: boolean;
  stopped: string | null;
}

const EXAMPLE = `<html lang="en"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Atherin Developer Lab — Developer & Security Tools</title>
  <meta name="description" content="A collection of powerful utilities designed to simplify development workflows.">
  <link rel="canonical" href="https://example.com/tools">
  <meta property="og:title" content="Atherin Developer Lab">
  <meta property="og:description" content="Your Digital Workspace.">
  <meta name="twitter:card" content="summary_large_image">
</head>`;

const host = (u?: string) => {
  try {
    return u ? new URL(u).hostname : "example.com";
  } catch {
    return "example.com";
  }
};

/** Image preview only for absolute http(s) URLs; loaded with no referrer. */
const SafeImage = ({ src, className }: { src?: string; className: string }) =>
  src && /^https?:\/\//.test(src) ? <img src={src} alt="" referrerPolicy="no-referrer" loading="lazy" className={className} onError={(e) => (e.currentTarget.style.display = "none")} /> : <div className={`${className} grid place-items-center bg-night-600 text-[12px] text-mist-400`}>No image</div>;

const Previews = ({ m, url }: { m: MetaReport; url?: string }) => {
  const title = m.og.title || m.title || "Untitled page";
  const desc = m.og.description || m.description || "";
  const site = host(m.canonical || url);
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="rounded-xl bg-white p-4 text-left">
        <p className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-neutral-500">Search result</p>
        <p className="truncate text-[12.5px] text-[#202124]">{site}</p>
        <p className="mt-0.5 line-clamp-1 text-[18px] leading-snug text-[#1a0dab]">{m.title || "Untitled page"}</p>
        <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[#4d5156]">{m.description || "No meta description — search engines will pick text from the page."}</p>
      </div>
      <div className="overflow-hidden rounded-xl border border-white/10 bg-night-900">
        <p className="px-4 pt-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-mist-400">Social card</p>
        <div className="m-3 overflow-hidden rounded-xl border border-white/10">
          <SafeImage src={m.og.image || m.twitter.image} className="aspect-[1.91/1] w-full object-cover" />
          <div className="bg-night-700 p-3">
            <p className="text-[11.5px] uppercase text-mist-400">{site}</p>
            <p className="line-clamp-1 text-[14px] font-semibold text-mist-100">{title}</p>
            <p className="line-clamp-2 text-[12.5px] text-mist-300">{desc}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetaTags = () => {
  const [source, setSource] = useState<"paste" | "fetch">("fetch");
  const [html, setHtml] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const { data, error, loading, run } = useLabCheck<Resp>("page");

  const report = useMemo(() => {
    if (source === "paste") return submitted ? extractMeta(submitted) : null;
    return data ? extractMeta(`${data.htmlTag}${data.head}`, data.url) : null;
  }, [source, submitted, data]);

  return (
    <>
      <Segmented label="Source" value={source} onChange={setSource} options={[{ value: "fetch", label: "Fetch URL (server)" }, { value: "paste", label: "Paste HTML (local)" }]} />
      {source === "fetch" ? (
        <TargetForm kind="url" label="Page URL" placeholder="https://example.com" value={url} onChange={setUrl} onSubmit={(v) => run({ url: v })} loading={loading} button="Preview" requireAuth hint="Only the page's <head> is returned by the server; the body is discarded." />
      ) : (
        <ToolInput label="HTML (head is enough)" value={html} onChange={setHtml} rows={10} maxLength={2 * 1024 * 1024} actions={<RunButton onClick={() => setSubmitted(html)} disabled={!html.trim()} className="h-8 rounded-lg px-3 text-[12.5px]">Analyse</RunButton>} />
      )}

      <ToolOutput label="Previews" loading={source === "fetch" && loading} isEmpty={!report && !(source === "fetch" && error)} empty="Fetch a URL or paste HTML to preview how it appears in search and social feeds." error={source === "fetch" && error ? <LabError error={error} /> : undefined}>
        {report && (
          <div className="space-y-4 p-3.5">
            {source === "fetch" && data && (
              <p className="break-all font-mono text-[12px] text-mist-400">
                {data.status} · {data.url}
              </p>
            )}
            {source === "fetch" && data && !data.headFound && <Notice tone="warn">No closing &lt;/head&gt; found in the first 1.5 MB.</Notice>}
            <Previews m={report} url={data?.url} />
          </div>
        )}
      </ToolOutput>

      {report && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="lab-panel" aria-label="Issues">
            <div className="lab-panel-head">
              <h2 className="lab-panel-title">Checks</h2>
            </div>
            {report.issues.length ? (
              <ul className="space-y-1.5 p-3.5">
                {report.issues.map((i, n) => (
                  <li key={n} className="flex items-start gap-2 text-[12.5px] text-mist-200">
                    <StatusChip status={i.level === "error" ? "fail" : i.level}>{i.level}</StatusChip>
                    {i.message}
                  </li>
                ))}
              </ul>
            ) : (
              <Notice tone="success" className="m-3">All essential tags present.</Notice>
            )}
          </section>
          <section className="lab-panel" aria-label="Tags">
            <div className="lab-panel-head">
              <h2 className="lab-panel-title">Tags found</h2>
            </div>
            <KeyValue
              rows={[
                { k: "title", v: report.title ? `${report.title} (${report.title.length})` : "—" },
                { k: "description", v: report.description ? `${report.description} (${report.description.length})` : "—" },
                { k: "canonical", v: report.canonical ?? "—" },
                { k: "robots", v: report.robots ?? "—" },
                { k: "viewport", v: report.viewport ?? "—" },
                { k: "lang", v: report.lang ?? "—" },
                ...Object.entries(report.og).map(([k, v]) => ({ k: `og:${k}`, v })),
                ...Object.entries(report.twitter).map(([k, v]) => ({ k: `twitter:${k}`, v })),
                ...(report.jsonLdTypes.length ? [{ k: "JSON-LD", v: report.jsonLdTypes.join(", ") }] : []),
                ...(report.alternates.length ? [{ k: "hreflang", v: report.alternates.map((a) => a.hreflang).join(", ") }] : []),
              ]}
            />
          </section>
        </div>
      )}
      <ToolGuide
        steps={["Fetch a page you're authorised to test, or paste its HTML to analyse locally.", "See a search-result snippet and a social card built from title, description and Open Graph tags.", "Fix flagged issues: length limits, missing og:image, noindex, canonical and viewport."]}
        notes="Previews approximate how platforms render cards; each platform applies its own truncation and caching. Paste mode parses HTML in an inert document — no scripts run."
        example={EXAMPLE}
        onExample={() => {
          setSource("paste");
          setHtml(EXAMPLE);
          setSubmitted(EXAMPLE);
        }}
      />
    </>
  );
};

export default MetaTags;
