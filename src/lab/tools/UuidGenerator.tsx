import { useState } from "react";
import ToolOutput, { CodeOutput } from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import DownloadButton from "../components/DownloadButton";
import { KeyValue, Notice, Range, RunButton, Segmented, TextField, Toggle, ToolGuide } from "../components/controls";
import { inspectUuid, uuidV4, uuidV7, type UuidInfo } from "../lib/uuid";

const UuidGenerator = () => {
  const [version, setVersion] = useState<"v4" | "v7">("v4");
  const [count, setCount] = useState(5);
  const [upper, setUpper] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [braces, setBraces] = useState(false);
  const [list, setList] = useState<string[]>([]);
  const [probe, setProbe] = useState("");
  const [info, setInfo] = useState<UuidInfo | null>(null);

  const generate = () => {
    const gen = version === "v4" ? uuidV4 : () => uuidV7();
    setList(
      Array.from({ length: count }, () => {
        let u = gen();
        if (!hyphens) u = u.replace(/-/g, "");
        if (upper) u = u.toUpperCase();
        return braces ? `{${u}}` : u;
      }),
    );
  };
  const text = list.join("\n");

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_1fr]">
        <div className="lab-panel space-y-5 p-4">
          <div>
            <p className="lab-label">Version</p>
            <Segmented
              label="UUID version"
              value={version}
              onChange={setVersion}
              options={[
                { value: "v4", label: "v4 · random" },
                { value: "v7", label: "v7 · time-ordered" },
              ]}
            />
            <p className="lab-hint">{version === "v4" ? "122 random bits from crypto.getRandomValues." : "Unix-ms timestamp + random; sorts by creation time (RFC 9562)."}</p>
          </div>
          <Range label="How many" value={count} onChange={setCount} min={1} max={500} />
          <div className="space-y-3">
            <Toggle checked={upper} onChange={setUpper} label="Uppercase" />
            <Toggle checked={hyphens} onChange={setHyphens} label="Hyphens" />
            <Toggle checked={braces} onChange={setBraces} label="Wrap in { braces }" />
          </div>
          <RunButton onClick={generate} className="w-full">
            Generate {count} UUID{count > 1 ? "s" : ""}
          </RunButton>
        </div>
        <ToolOutput
          label={list.length ? `${list.length} UUID${list.length > 1 ? "s" : ""}` : "UUIDs"}
          isEmpty={!list.length}
          empty="Press Generate."
          actions={
            <>
              <CopyButton value={text} label="Copy all" />
              <DownloadButton data={text} filename={`uuids-${version}.txt`} />
            </>
          }
        >
          <CodeOutput value={text} />
        </ToolOutput>
      </div>

      <div className="lab-panel p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <TextField label="Inspect a UUID" value={probe} onChange={setProbe} placeholder="0190f7d4-7b2c-7c3e-9a51-2f6b1d0e8a44" className="flex-1" onEnter={() => setInfo(inspectUuid(probe))} />
          <RunButton onClick={() => setInfo(inspectUuid(probe))} disabled={!probe.trim()} className="sm:mb-[1px]">
            Inspect
          </RunButton>
        </div>
        {info && (
          <div className="mt-3">
            {!info.valid ? (
              <Notice tone="error">Not a valid UUID.</Notice>
            ) : (
              <KeyValue
                className="rounded-xl border border-white/[0.06]"
                rows={[
                  { k: "Version", v: info.note ?? `v${info.version}` },
                  ...(info.variant ? [{ k: "Variant", v: info.variant }] : []),
                  ...(info.timestamp ? [{ k: "Embedded time", v: `${info.timestamp.toISOString()}` }] : []),
                ]}
              />
            )}
          </div>
        )}
      </div>
      <ToolGuide
        steps={["Pick v4 (random) or v7 (time-ordered, ideal for database keys).", "Set the quantity and format options.", "Generate, then copy or download the list.", "Paste any UUID into Inspect to see its version, variant and embedded timestamp (v1/v7)."]}
        example={"v4: 3b241101-e2bb-4255-8caf-4136c566a962\nv7: 0190f7d4-7b2c-7c3e-9a51-2f6b1d0e8a44"}
        onExample={() => {
          setProbe("0190f7d4-7b2c-7c3e-9a51-2f6b1d0e8a44");
          setInfo(inspectUuid("0190f7d4-7b2c-7c3e-9a51-2f6b1d0e8a44"));
        }}
      />
    </>
  );
};

export default UuidGenerator;
