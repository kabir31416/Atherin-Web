import { useState } from "react";
import ToolInput from "../components/ToolInput";
import ToolOutput, { CodeOutput } from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import { Notice, RunButton, Segmented, ToolGuide } from "../components/controls";
import { decodeEntities, encodeEntities } from "../lib/encoding";

const EXAMPLE = `<a href="/tools?x=1&y=2">Atherin's “Dev Lab” — © 2026</a>`;

const HtmlEntities = () => {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [style, setStyle] = useState<"minimal" | "named" | "numeric">("minimal");
  const [input, setInput] = useState("");
  const [out, setOut] = useState<{ text?: string; error?: string } | null>(null);

  const run = (text = input, m = mode) => {
    try {
      if (!text) throw new Error("Enter some input first.");
      setOut({ text: m === "encode" ? encodeEntities(text, style) : decodeEntities(text) });
    } catch (e) {
      setOut({ error: (e as Error).message });
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Segmented label="Mode" value={mode} onChange={(m) => { setMode(m); setOut(null); }} options={[{ value: "encode", label: "Encode" }, { value: "decode", label: "Decode" }]} />
        {mode === "encode" && (
          <Segmented
            label="Style"
            size="sm"
            value={style}
            onChange={setStyle}
            options={[
              { value: "minimal", label: "Unsafe only", title: "& < > \" ' — enough for safe HTML text & attributes" },
              { value: "named", label: "Named", title: "Named entities where common, numeric for other non-ASCII" },
              { value: "numeric", label: "Numeric", title: "Hex numeric references for all non-ASCII" },
            ]}
          />
        )}
        <RunButton onClick={() => run()} disabled={!input} className="ml-auto">
          {mode === "encode" ? "Encode" : "Decode"}
        </RunButton>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <ToolInput label="Input" value={input} onChange={setInput} rows={10} gutter={false} placeholder={mode === "encode" ? "<p>Tom & Jerry</p>" : "&lt;p&gt;Tom &amp; Jerry&lt;/p&gt;"} />
        <ToolOutput label="Output" isEmpty={!out} error={out?.error ? <Notice tone="error">{out.error}</Notice> : undefined} actions={out?.text !== undefined && <CopyButton value={out.text} />}>
          {out?.text !== undefined && <CodeOutput value={out.text} wrap />}
        </ToolOutput>
      </div>
      <ToolGuide
        steps={["Encode escapes characters so text displays literally inside HTML.", "Decode converts every HTML5 named, decimal and hex entity back to characters.", "Decoding uses an inert document — markup in your input is never rendered or executed."]}
        example={EXAMPLE}
        onExample={() => {
          setMode("encode");
          setInput(EXAMPLE);
          run(EXAMPLE, "encode");
        }}
      />
    </>
  );
};

export default HtmlEntities;
