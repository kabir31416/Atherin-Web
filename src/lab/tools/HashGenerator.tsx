import { useState } from "react";
import ToolInput from "../components/ToolInput";
import ToolOutput from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import { Notice, RunButton, Segmented, StatusChip, TextField, Toggle, ToolGuide } from "../components/controls";
import { digest, digestFile, encodeDigest, HASH_ALGS, WEAK_ALGS, type HashAlg } from "../lib/hash";
import { cn } from "@/lib/utils";

const MAX_FILE = 2 * 1024 * 1024 * 1024;

const HashGenerator = () => {
  const [source, setSource] = useState<"text" | "file">("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [algs, setAlgs] = useState<HashAlg[]>(["SHA-256", "SHA-512", "MD5", "SHA-1"]);
  const [enc, setEnc] = useState<"hex" | "HEX" | "base64">("hex");
  const [useHmac, setUseHmac] = useState(false);
  const [hmacKey, setHmacKey] = useState("");
  const [expected, setExpected] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  const [results, setResults] = useState<{ alg: HashAlg; bytes: Uint8Array }[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleAlg = (a: HashAlg) => setAlgs((cur) => (cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]));

  const run = async (t = text, src = source) => {
    setError(null);
    if (!algs.length) return setError("Select at least one algorithm.");
    if (useHmac && !hmacKey) return setError("Enter an HMAC key or turn HMAC off.");
    const key = useHmac ? new TextEncoder().encode(hmacKey) : undefined;
    const ordered = HASH_ALGS.filter((a) => algs.includes(a));
    try {
      if (src === "text") {
        const data = new TextEncoder().encode(t);
        setResults(ordered.map((alg) => ({ alg, bytes: digest(alg, data, key) })));
      } else {
        if (!file) return setError("Choose a file first.");
        if (file.size > MAX_FILE) return setError("Files over 2 GB aren't supported.");
        const out: { alg: HashAlg; bytes: Uint8Array }[] = [];
        for (let i = 0; i < ordered.length; i++) {
          setBusy(0);
          out.push({ alg: ordered[i], bytes: await digestFile(ordered[i], file, (f) => setBusy((i + f) / ordered.length), key) });
        }
        setResults(out);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const norm = (s: string) => s.trim().replace(/\s+/g, "").toLowerCase();
  const exp = norm(expected);

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Segmented label="Source" value={source} onChange={(s) => { setSource(s); setResults(null); }} options={[{ value: "text", label: "Text" }, { value: "file", label: "File" }]} />
        <Segmented label="Output encoding" size="sm" value={enc} onChange={setEnc} options={[{ value: "hex", label: "hex" }, { value: "HEX", label: "HEX" }, { value: "base64", label: "Base64" }]} />
        <RunButton onClick={() => run()} loading={busy !== null} className="ml-auto">
          {busy !== null ? `Hashing ${Math.round(busy * 100)}%` : "Generate hashes"}
        </RunButton>
      </div>

      <div className="lab-panel p-4">
        <p className="lab-label">Algorithms</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Algorithms">
          {HASH_ALGS.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={algs.includes(a)}
              onClick={() => toggleAlg(a)}
              className={cn("rounded-lg border px-2.5 py-1 font-mono text-[12px] transition-colors", algs.includes(a) ? "border-flare-500/50 bg-flare-500/15 text-flare-200" : "border-white/10 text-mist-300 hover:text-mist-100")}
            >
              {a}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Toggle checked={useHmac} onChange={setUseHmac} label="HMAC (keyed hash)" />
            {useHmac && <TextField label="HMAC key" type="password" value={hmacKey} onChange={setHmacKey} data-1p-ignore data-lpignore hint="Kept in memory only." />}
          </div>
          <TextField label="Compare with expected hash (optional)" value={expected} onChange={setExpected} placeholder="Paste a checksum to verify" />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {source === "text" ? (
          <ToolInput label="Text" value={text} onChange={setText} rows={12} gutter={false} sensitive placeholder="Text to hash (UTF-8)" />
        ) : (
          <div className="lab-panel flex flex-col">
            <div className="lab-panel-head">
              <span className="lab-panel-title">File</span>
            </div>
            <label className="m-3 flex flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 p-8 text-center text-[13px] text-mist-300 transition-colors hover:border-white/30">
              <input type="file" className="sr-only" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setResults(null); }} />
              {file ? (
                <>
                  <span className="font-mono text-mist-100">{file.name}</span>
                  <span>{file.size.toLocaleString()} bytes · click to change</span>
                </>
              ) : (
                <>
                  <span className="text-mist-100">Choose a file</span>
                  <span>Read in 4 MB chunks locally — never uploaded.</span>
                </>
              )}
            </label>
          </div>
        )}
        <ToolOutput label="Digests" isEmpty={!results} error={error ? <Notice tone="error">{error}</Notice> : undefined} empty="Select algorithms and press Generate.">
          {results && (
            <ul className="divide-y divide-white/[0.05]">
              {results.map(({ alg, bytes }) => {
                const value = encodeDigest(bytes, enc);
                const match = exp && (norm(value) === exp || norm(encodeDigest(bytes, "hex")) === exp || encodeDigest(bytes, "base64").trim() === expected.trim());
                return (
                  <li key={alg} className="px-3.5 py-3">
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-mono text-[12px] text-mist-300">
                        {useHmac ? `HMAC-${alg}` : alg}
                        {WEAK_ALGS.includes(alg) && <StatusChip status="warn">not collision-resistant</StatusChip>}
                        {exp && (match ? <StatusChip status="pass">matches</StatusChip> : null)}
                      </span>
                      <CopyButton value={value} />
                    </div>
                    <p className="break-all font-mono text-[12.5px] text-mist-100">{value}</p>
                  </li>
                );
              })}
            </ul>
          )}
          {results && exp && !results.some(({ bytes }) => norm(encodeDigest(bytes, "hex")) === exp || encodeDigest(bytes, "base64").trim() === expected.trim()) && (
            <Notice tone="warn" className="m-3">None of the computed digests match the expected value.</Notice>
          )}
        </ToolOutput>
      </div>
      <ToolGuide
        steps={["Choose text or a file and select algorithms.", "Optionally enable HMAC with a key, or paste an expected checksum to verify a download.", "Generate — all hashing runs locally (files are streamed in chunks).", "Don't store passwords with these hashes; use a slow KDF such as Argon2id, scrypt or bcrypt."]}
        example={`"hello" → SHA-256\n2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824`}
        onExample={() => {
          setSource("text");
          setText("hello");
          setExpected("2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824");
          void run("hello", "text");
        }}
      />
    </>
  );
};

export default HashGenerator;
