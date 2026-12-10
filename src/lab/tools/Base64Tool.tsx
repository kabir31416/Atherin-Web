import { useState } from "react";
import ToolInput from "../components/ToolInput";
import ToolOutput, { CodeOutput } from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import DownloadButton from "../components/DownloadButton";
import { Notice, RunButton, Segmented, Toggle, ToolGuide } from "../components/controls";
import { bytesToBase64, decodeBase64Text, encodeBase64Text, toBase64Url } from "../lib/encoding";

const MAX_FILE = 25 * 1024 * 1024;

type Result = { text: string; binary?: boolean; bytes?: Uint8Array; note?: string } | { error: string };

const Base64Tool = () => {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [urlSafe, setUrlSafe] = useState(false);
  const [dataUri, setDataUri] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; type: string } | null>(null);

  const run = (text = input, m = mode) => {
    try {
      if (!text) throw new Error("Enter some input first.");
      if (m === "encode") setResult({ text: encodeBase64Text(text, urlSafe) });
      else {
        const stripped = text.trim().replace(/^data:[^,]*;base64,/i, "");
        const r = decodeBase64Text(stripped);
        setResult({ text: r.text, binary: r.binary, bytes: r.bytes, note: r.binary ? "Decoded bytes aren't valid UTF-8 text — showing a hex dump. Download to get the raw file." : undefined });
      }
    } catch (e) {
      setResult({ error: (e as Error).message });
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE) {
      setResult({ error: `File is ${(file.size / 1048576).toFixed(1)} MB; the limit is 25 MB.` });
      return;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    let b64 = bytesToBase64(bytes);
    if (urlSafe) b64 = toBase64Url(b64);
    setFileInfo({ name: file.name, type: file.type || "application/octet-stream" });
    setMode("encode");
    setInput("");
    setResult({ text: dataUri ? `data:${file.type || "application/octet-stream"};base64,${b64}` : b64, note: `Encoded ${file.name} (${bytes.length.toLocaleString()} bytes) locally.` });
  };

  const ok = result && "text" in result ? result : null;

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Segmented label="Mode" value={mode} onChange={(m) => { setMode(m); setResult(null); }} options={[{ value: "encode", label: "Encode" }, { value: "decode", label: "Decode" }]} />
        <Toggle checked={urlSafe} onChange={setUrlSafe} label="URL-safe (Base64URL)" />
        <label className="lab-btn-ghost cursor-pointer border-white/10">
          <input type="file" className="sr-only" onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
          Encode a file…
        </label>
        <Toggle checked={dataUri} onChange={setDataUri} label="Files as data: URI" />
        <RunButton onClick={() => run()} disabled={!input} className="ml-auto">
          {mode === "encode" ? "Encode" : "Decode"}
        </RunButton>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <ToolInput
          label={mode === "encode" ? "Text (UTF-8)" : "Base64 / Base64URL"}
          value={input}
          onChange={(v) => { setInput(v); setFileInfo(null); }}
          rows={14}
          gutter={false}
          placeholder={mode === "encode" ? "Hello, Atherin 👋" : "SGVsbG8sIEF0aGVyaW4g8J+Riw=="}
        />
        <ToolOutput
          label="Output"
          isEmpty={!result}
          error={result && "error" in result ? <Notice tone="error">{result.error}</Notice> : undefined}
          actions={
            ok && (
              <>
                <CopyButton value={ok.text} />
                {ok.bytes ? (
                  <DownloadButton data={new Blob([ok.bytes])} filename="decoded.bin" label="Download bytes" />
                ) : (
                  <DownloadButton data={ok.text} filename={fileInfo ? `${fileInfo.name}.b64.txt` : mode === "encode" ? "encoded.txt" : "decoded.txt"} />
                )}
              </>
            )
          }
        >
          {ok && (
            <>
              {ok.note && <Notice tone={ok.binary ? "warn" : "info"} className="m-3">{ok.note}</Notice>}
              <CodeOutput value={ok.text.length > 400_000 ? `${ok.text.slice(0, 400_000)}\n… (truncated in view — copy or download for the full output)` : ok.text} wrap />
            </>
          )}
        </ToolOutput>
      </div>
      <ToolGuide
        steps={["Choose Encode or Decode.", "Paste text — UTF-8 (emoji, accents) is handled correctly.", "Decoding accepts standard or URL-safe alphabets, with or without padding, and data: URIs.", "Files up to 25 MB are encoded locally; nothing is uploaded."]}
        example={"Hello, Atherin 👋  →  SGVsbG8sIEF0aGVyaW4g8J+Riw=="}
        onExample={() => {
          setMode("encode");
          setInput("Hello, Atherin 👋");
          run("Hello, Atherin 👋", "encode");
        }}
      />
    </>
  );
};

export default Base64Tool;
