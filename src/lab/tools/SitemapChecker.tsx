import { useMemo, useState } from "react";
import ToolInput from "../components/ToolInput";
import ToolOutput from "../components/ToolOutput";
import TargetForm from "../components/TargetForm";
import LabError from "../components/LabError";
import DownloadButton from "../components/DownloadButton";
import { Notice, RunButton, Segmented, Stat, StatusChip, ToolGuide } from "../components/controls";
import { useLabCheck } from "../hooks/use-lab-check";
import { parseSitemap, type SitemapReport } from "../lib/sitemap";

interface Resp {
  url: string;
  status: number;
  body: string | null;
  truncated?: boolean;
  stopped: string | null;
}

const EXAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://example.com/</loc><lastmod>2026-01-15</lastmod><priority>1.0</priority></url>
  <url><loc>https://example.com/tools</loc><changefreq>weekly</changefreq></url>
  <url><loc>/relative-path</loc><lastmod>15/01/2026</lastmod></url>
  <url><loc>https://example.com/tools</loc></url>
</urlset>`;

const SitemapChecker = () => {
  const [source, setSource] = useState<"paste" | "fetch">("paste");
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const { data, error, loading, run } = useLabCheck<Resp>("sitemap");

  const content = source === "paste" ? submitted : data?.body ?? null;
  const result = useMemo((): { ok: true; r: SitemapReport } | { ok: false; error: string } | null => {
    if (!content) return null;
    try {
      return { ok: true, r: parseSitemap(content, source === "fetch" ? data?.url : undefined) };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }, [content, source, data?.url]);

  const r = result?.ok ? result.r : null;
  const errors = r?.issues.filter((i) => i.level === "error").length ?? 0;

  return (
    <>
      <Segmented label="Source" value={source} onChange={setSource} options={[{ value: "paste", label: "Paste XML (local)" }, { value: "fetch", label: "Fetch URL (server)" }]} />
      {source === "fetch" ? (
        <TargetForm kind="url" label="Sitemap URL" placeholder="https://example.com/sitemap.xml" value={url} onChange={setUrl} onSubmit={(v) => run({ url: v })} loading={loading} button="Fetch & validate" requireAuth hint="XML, gzip-compressed XML or plain-text sitemaps up to 5 MB." />
      ) : (
        <ToolInput
          label="Sitemap XML"
          value={text}
          onChange={setText}
          rows={12}
          maxLength={10 * 1024 * 1024}
          placeholder={'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">…'}
          actions={
            <RunButton onClick={() => setSubmitted(text)} disabled={!text.trim()} className="h-8 rounded-lg px-3 text-[12.5px]">
              Validate
            </RunButton>
          }
        />
      )}

      <ToolOutput
        label="Validation"
        loading={source === "fetch" && loading}
        isEmpty={!result && !(source === "fetch" && (error || data))}
        empty="Paste or fetch a sitemap to validate it."
        error={source === "fetch" && error ? <LabError error={error} /> : result && result.ok === false ? <Notice tone="error">{result.error}</Notice> : undefined}
        actions={r && <DownloadButton data={r.entries.map((e) => e.loc).join("\n")} filename="sitemap-urls.txt" label="Export URLs" />}
      >
        {source === "fetch" && data && data.body === null && <Notice tone="error" className="m-3">The server responded with HTTP {data.status}.</Notice>}
        {r && (
          <div className="space-y-4 p-3.5">
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <Stat label="Type" value={r.kind} />
              <Stat label="Entries" value={r.entries.length.toLocaleString()} />
              <Stat label="Errors" value={errors} />
              <Stat label="Warnings" value={r.issues.length - errors} />
            </div>
            {data?.truncated && source === "fetch" && <Notice tone="warn">Sitemap exceeds 5 MB; only the first 5 MB was analysed.</Notice>}
            {r.kind === "sitemapindex" && <Notice tone="info">This is a sitemap index. Validate each child sitemap listed below separately.</Notice>}
            {r.issues.length === 0 ? (
              <Notice tone="success">No problems found.</Notice>
            ) : (
              <ul tabIndex={0} className="lab-scroll max-h-64 space-y-1.5 overflow-auto">
                {r.issues.map((i, n) => (
                  <li key={n} className="flex items-start gap-2 text-[12.5px] text-mist-200">
                    <StatusChip status={i.level === "error" ? "fail" : i.level}>{i.level}</StatusChip>
                    <span className="break-all">{i.message}</span>
                  </li>
                ))}
              </ul>
            )}
            <div tabIndex={0} className="lab-scroll max-h-80 overflow-auto rounded-xl border border-white/[0.06]">
              <table className="w-full text-left text-[12px]">
                <thead className="sticky top-0 bg-night-800 font-mono text-[10.5px] uppercase tracking-[0.12em] text-mist-400">
                  <tr>
                    <th className="px-3 py-2">loc</th>
                    <th className="px-3 py-2">lastmod</th>
                    <th className="px-3 py-2">freq</th>
                    <th className="px-3 py-2">priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] font-mono text-mist-200">
                  {r.entries.slice(0, 500).map((e, i) => (
                    <tr key={i}>
                      <td className="max-w-[28rem] break-all px-3 py-1.5">{e.loc}</td>
                      <td className="px-3 py-1.5">{e.lastmod ?? ""}</td>
                      <td className="px-3 py-1.5">{e.changefreq ?? ""}</td>
                      <td className="px-3 py-1.5">{e.priority ?? ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {r.entries.length > 500 && <p className="text-[12px] text-mist-400">Showing 500 of {r.entries.length.toLocaleString()} entries — export for the full list.</p>}
          </div>
        )}
      </ToolOutput>
      <ToolGuide
        steps={["Paste sitemap XML (validated locally) or fetch one from a site you're authorised to test.", "Checks the sitemaps.org schema: absolute URLs, W3C dates, changefreq/priority values, duplicates, host mismatches and size limits.", "Export the list of URLs as a text file."]}
        example={EXAMPLE}
        onExample={() => {
          setSource("paste");
          setText(EXAMPLE);
          setSubmitted(EXAMPLE);
        }}
      />
    </>
  );
};

export default SitemapChecker;
