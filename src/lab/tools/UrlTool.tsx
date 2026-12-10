import { useState } from "react";
import ToolInput from "../components/ToolInput";
import ToolOutput, { CodeOutput } from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import { KeyValue, Notice, RunButton, Segmented, Toggle, ToolGuide } from "../components/controls";
import { parseUrl, urlDecode, urlEncode, type ParsedUrl } from "../lib/encoding";

type Mode = "encode" | "decode" | "parse";
const EXAMPLE = "https://atherin.cc/tools?q=json formatter&tags=dev,format&redirect=/a b#top";

const UrlTool = () => {
  const [mode, setMode] = useState<Mode>("encode");
  const [variant, setVariant] = useState<"component" | "uri">("component");
  const [plus, setPlus] = useState(false);
  const [input, setInput] = useState("");
  const [out, setOut] = useState<{ text?: string; parsed?: ParsedUrl; error?: string } | null>(null);

  const run = (text = input, m = mode) => {
    try {
      if (!text) throw new Error("Enter some input first.");
      if (m === "encode") setOut({ text: urlEncode(text, variant) });
      else if (m === "decode") setOut({ text: urlDecode(text, plus) });
      else setOut({ parsed: parseUrl(text) });
    } catch (e) {
      setOut({ error: (e as Error).message });
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Segmented label="Mode" value={mode} onChange={(m) => { setMode(m); setOut(null); }} options={[{ value: "encode", label: "Encode" }, { value: "decode", label: "Decode" }, { value: "parse", label: "Parse URL" }]} />
        {mode === "encode" && (
          <Segmented
            label="Encoding"
            size="sm"
            value={variant}
            onChange={setVariant}
            options={[
              { value: "component", label: "Component", title: "encodeURIComponent — for query values & path segments" },
              { value: "uri", label: "Full URI", title: "encodeURI — keeps : / ? # & =" },
            ]}
          />
        )}
        {mode === "decode" && <Toggle checked={plus} onChange={setPlus} label="Treat + as space (form encoding)" />}
        <RunButton onClick={() => run()} disabled={!input} className="ml-auto">
          {mode === "parse" ? "Parse" : mode === "encode" ? "Encode" : "Decode"}
        </RunButton>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <ToolInput label="Input" value={input} onChange={setInput} rows={10} gutter={false} placeholder={mode === "parse" ? "https://example.com/path?x=1#hash" : "a value & more/stuff?"} />
        <ToolOutput
          label="Output"
          isEmpty={!out}
          error={out?.error ? <Notice tone="error">{out.error}</Notice> : undefined}
          actions={out?.text !== undefined && <CopyButton value={out.text} />}
        >
          {out?.text !== undefined && <CodeOutput value={out.text} wrap />}
          {out?.parsed && (
            <>
              <KeyValue
                rows={[
                  { k: "Protocol", v: out.parsed.protocol },
                  { k: "Host", v: out.parsed.hostname },
                  { k: "Port", v: out.parsed.port || "(default)" },
                  { k: "Path", v: out.parsed.pathname },
                  { k: "Fragment", v: out.parsed.hash || "—" },
                  ...(out.parsed.username ? [{ k: "Username", v: out.parsed.username }] : []),
                  { k: "Normalised", v: out.parsed.href },
                ]}
              />
              <div className="border-t border-white/[0.06] px-3.5 py-2.5">
                <p className="lab-panel-title mb-2">Query parameters ({out.parsed.params.length})</p>
                {out.parsed.params.length ? (
                  <KeyValue className="rounded-xl border border-white/[0.05]" rows={out.parsed.params.map(([k, v], i) => ({ k: `${k}${out.parsed!.params.filter(([x]) => x === k).length > 1 ? ` [${i}]` : ""}`, v: v || "(empty)" }))} />
                ) : (
                  <p className="text-[12.5px] text-mist-400">None.</p>
                )}
              </div>
            </>
          )}
        </ToolOutput>
      </div>
      <ToolGuide
        steps={["Encode a value for use in a URL (Component mode escapes reserved characters like & = / ?).", "Decode percent-encoded text — enable “+ as space” for HTML form data.", "Parse breaks a URL into protocol, host, path, fragment and decoded query parameters."]}
        example={EXAMPLE}
        onExample={() => {
          setMode("parse");
          setInput(EXAMPLE);
          run(EXAMPLE, "parse");
        }}
      />
    </>
  );
};

export default UrlTool;
