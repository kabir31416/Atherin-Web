import { useState } from "react";
import ToolInput from "../components/ToolInput";
import ToolOutput, { CodeOutput } from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import DownloadButton from "../components/DownloadButton";
import { Notice, RunButton, Segmented, Stat, Toggle, ToolGuide } from "../components/controls";
import { formatJson, type JsonResult } from "../lib/json";

const EXAMPLE = `{"name":"Atherin Developer Lab","version":1,"tags":["json","format"],"browserOnly":true,"limits":{"maxInput":"2 MB","indent":[2,4,"tab"]}}`;

type Indent = "2" | "4" | "tab" | "min";

const JsonFormatter = () => {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState<Indent>("2");
  const [sortKeys, setSortKeys] = useState(false);
  const [result, setResult] = useState<JsonResult | null>(null);

  const run = (text = input) => {
    setResult(formatJson(text, { indent: indent === "tab" ? "tab" : indent === "min" ? 0 : Number(indent), sortKeys }));
  };

  return (
    <>
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label="Indentation"
          value={indent}
          onChange={setIndent}
          options={[
            { value: "2", label: "2 spaces" },
            { value: "4", label: "4 spaces" },
            { value: "tab", label: "Tabs" },
            { value: "min", label: "Minify" },
          ]}
        />
        <Toggle checked={sortKeys} onChange={setSortKeys} label="Sort keys A→Z" />
        <RunButton onClick={() => run()} disabled={!input.trim()} className="ml-auto">
          {indent === "min" ? "Minify" : "Format"} &amp; validate
        </RunButton>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <ToolInput
          label="JSON input"
          value={input}
          onChange={(v) => {
            setInput(v);
            setResult(null);
          }}
          placeholder='{"paste": "JSON here"}'
          rows={18}
          error={result && result.ok === false ? `${result.error}${result.line ? ` (line ${result.line}, column ${result.column})` : ""}` : null}
        />
        <ToolOutput
          label="Result"
          isEmpty={!result}
          empty="Formatted JSON will appear here."
          error={result && result.ok === false ? <Notice tone="error" title="Invalid JSON">{result.error}{result.line ? ` — line ${result.line}, column ${result.column}.` : ""}</Notice> : undefined}
          actions={
            result?.ok && (
              <>
                <CopyButton value={result.output} />
                <DownloadButton data={result.output} filename="formatted.json" mime="application/json" />
              </>
            )
          }
        >
          {result?.ok && (
            <>
              <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
                <Stat label="Root" value={result.stats.type} />
                <Stat label="Keys" value={result.stats.keys.toLocaleString()} />
                <Stat label="Depth" value={result.stats.depth} />
                <Stat label="Size" value={`${result.stats.bytes.toLocaleString()} B`} />
              </div>
              <Notice tone="success" className="mx-3 mb-3">
                Valid JSON.
              </Notice>
              <CodeOutput value={result.output} />
            </>
          )}
        </ToolOutput>
      </div>
      <ToolGuide
        steps={["Paste JSON into the input panel.", "Choose indentation, or Minify to remove whitespace.", "Optionally sort object keys alphabetically (recursively).", "Press Format & validate — errors show the exact line and column."]}
        example={EXAMPLE}
        onExample={() => {
          setInput(EXAMPLE);
          run(EXAMPLE);
        }}
      />
    </>
  );
};

export default JsonFormatter;
