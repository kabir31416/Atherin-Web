import { useMemo, useState } from "react";
import { createTwoFilesPatch, diffLines, diffWordsWithSpace, type ChangeObject } from "diff";
import ToolInput from "../components/ToolInput";
import ToolOutput from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import DownloadButton from "../components/DownloadButton";
import { Notice, RunButton, Segmented, Stat, Toggle, ToolGuide } from "../components/controls";
import { cn } from "@/lib/utils";

interface Row {
  type: "same" | "add" | "del";
  a?: number;
  b?: number;
  text: string;
  words?: ChangeObject<string>[];
}

const EX_A = `function greet(name) {
  console.log("Hello " + name);
  return true;
}`;
const EX_B = `function greet(name, greeting = "Hello") {
  console.log(\`\${greeting}, \${name}!\`);
  return true;
}

export default greet;`;

const toRows = (changes: ChangeObject<string>[]): Row[] => {
  const rows: Row[] = [];
  let a = 1;
  let b = 1;
  for (const c of changes) {
    const lines = c.value.replace(/\n$/, "").split("\n");
    for (const text of lines) {
      if (c.added) rows.push({ type: "add", b: b++, text });
      else if (c.removed) rows.push({ type: "del", a: a++, text });
      else rows.push({ type: "same", a: a++, b: b++, text });
    }
  }
  // word-level highlight for 1:1 replaced lines
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].type !== "del") continue;
    let j = i;
    while (j < rows.length && rows[j].type === "del") j++;
    let k = j;
    while (k < rows.length && rows[k].type === "add") k++;
    const dels = j - i;
    const adds = k - j;
    for (let n = 0; n < Math.min(dels, adds); n++) {
      const w = diffWordsWithSpace(rows[i + n].text, rows[j + n].text);
      rows[i + n].words = w.filter((x) => !x.added);
      rows[j + n].words = w.filter((x) => !x.removed);
    }
    i = k - 1;
  }
  return rows;
};

const DiffChecker = () => {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [ignoreWs, setIgnoreWs] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [view, setView] = useState<"unified" | "split">("unified");
  const [ran, setRan] = useState<{ rows: Row[]; patch: string } | { error: string } | null>(null);

  const run = (a = left, b = right) => {
    const changes = diffLines(a, b, { ignoreWhitespace: ignoreWs, ignoreCase, timeout: 3000 } as never) as ChangeObject<string>[] | undefined;
    if (!changes) {
      setRan({ error: "These inputs are too different to diff within 3 seconds." });
      return;
    }
    const patch = createTwoFilesPatch("original", "modified", a, b, "", "", { ignoreWhitespace: ignoreWs } as never) as string;
    setRan({ rows: toRows(changes), patch });
  };

  const stats = useMemo(() => {
    if (!ran || "error" in ran) return null;
    return { add: ran.rows.filter((r) => r.type === "add").length, del: ran.rows.filter((r) => r.type === "del").length };
  }, [ran]);

  const renderText = (r: Row) =>
    r.words
      ? r.words.map((w, i) => (
          <span key={i} className={cn(w.added && "rounded-sm bg-emerald-400/30", w.removed && "rounded-sm bg-red-400/30")}>
            {w.value}
          </span>
        ))
      : r.text || " ";

  const lineCls = (t: Row["type"]) => (t === "add" ? "lab-diff-add" : t === "del" ? "lab-diff-del" : "text-mist-300");

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Toggle checked={ignoreWs} onChange={setIgnoreWs} label="Ignore whitespace" />
        <Toggle checked={ignoreCase} onChange={setIgnoreCase} label="Ignore case" />
        <Segmented label="View" size="sm" value={view} onChange={setView} options={[{ value: "unified", label: "Unified" }, { value: "split", label: "Side by side" }]} />
        <RunButton onClick={() => run()} disabled={!left && !right} className="ml-auto">
          Compare
        </RunButton>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <ToolInput label="Original" value={left} onChange={setLeft} rows={12} maxLength={1_000_000} />
        <ToolInput label="Modified" value={right} onChange={setRight} rows={12} maxLength={1_000_000} />
      </div>
      <ToolOutput
        label="Differences"
        isEmpty={!ran}
        empty="Paste two versions and press Compare."
        error={ran && "error" in ran ? <Notice tone="error">{ran.error}</Notice> : undefined}
        actions={
          ran && "patch" in ran && (
            <>
              <CopyButton value={ran.patch} label="Copy patch" />
              <DownloadButton data={ran.patch} filename="changes.patch" mime="text/x-diff" label="Download .patch" />
            </>
          )
        }
      >
        {ran && "rows" in ran && stats && (
          <>
            <div className="grid grid-cols-3 gap-2 p-3">
              <Stat label="Added" value={<span className="text-emerald-300">+{stats.add}</span>} />
              <Stat label="Removed" value={<span className="text-red-300">−{stats.del}</span>} />
              <Stat label="Lines" value={ran.rows.length} />
            </div>
            {stats.add + stats.del === 0 && <Notice tone="success" className="mx-3 mb-3">No differences{ignoreWs || ignoreCase ? " (with the selected ignore options)" : ""}.</Notice>}
            <div tabIndex={0} className="lab-scroll max-h-[560px] overflow-auto border-t border-white/[0.06] font-mono text-[12.5px] leading-[1.6]">
              {view === "unified" ? (
                <table className="w-full border-collapse">
                  <tbody>
                    {ran.rows.map((r, i) => (
                      <tr key={i} className={lineCls(r.type)}>
                        <td className="w-10 select-none px-2 text-right text-mist-400">{r.a ?? ""}</td>
                        <td className="w-10 select-none px-2 text-right text-mist-400">{r.b ?? ""}</td>
                        <td className="w-5 select-none text-center">{r.type === "add" ? "+" : r.type === "del" ? "−" : ""}</td>
                        <td className="whitespace-pre pr-3">{renderText(r)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <SplitView rows={ran.rows} renderText={renderText} lineCls={lineCls} />
              )}
            </div>
          </>
        )}
      </ToolOutput>
      <ToolGuide
        steps={["Paste the original text on the left and the modified version on the right.", "Choose whether to ignore whitespace or case.", "Compare — changed words are highlighted within modified lines.", "Download a unified .patch to apply with git apply or patch."]}
        example={"Two versions of a small JavaScript function."}
        onExample={() => {
          setLeft(EX_A);
          setRight(EX_B);
          run(EX_A, EX_B);
        }}
      />
    </>
  );
};

/** Pair deletions with additions into two columns. */
const SplitView = ({ rows, renderText, lineCls }: { rows: Row[]; renderText: (r: Row) => React.ReactNode; lineCls: (t: Row["type"]) => string }) => {
  const pairs: [Row | null, Row | null][] = [];
  for (let i = 0; i < rows.length; ) {
    if (rows[i].type === "same") {
      pairs.push([rows[i], rows[i]]);
      i++;
      continue;
    }
    const dels: Row[] = [];
    const adds: Row[] = [];
    while (i < rows.length && rows[i].type === "del") dels.push(rows[i++]);
    while (i < rows.length && rows[i].type === "add") adds.push(rows[i++]);
    for (let n = 0; n < Math.max(dels.length, adds.length); n++) pairs.push([dels[n] ?? null, adds[n] ?? null]);
  }
  const cell = (r: Row | null, side: "a" | "b") => (
    <>
      <td className="w-10 select-none border-l border-white/[0.04] px-2 text-right text-mist-400 first:border-l-0">{r ? r[side] : ""}</td>
      <td className={cn("w-1/2 whitespace-pre pr-3", r ? lineCls(r.type) : "bg-night-900/40")}>{r ? renderText(r) : ""}</td>
    </>
  );
  return (
    <table className="w-full table-fixed border-collapse">
      <tbody>
        {pairs.map(([a, b], i) => (
          <tr key={i}>
            {cell(a, "a")}
            {cell(b, "b")}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default DiffChecker;
