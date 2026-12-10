import { useEffect, useMemo, useState } from "react";
import ToolOutput from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import { KeyValue, Notice, Segmented, SelectBox, TextField, ToolGuide } from "../components/controls";
import { formatInZone, isoWeek, parseTimeInput, relative, type Unit } from "../lib/timestamp";

const ZONES = ["UTC", "America/Los_Angeles", "America/New_York", "Europe/London", "Europe/Berlin", "Asia/Dhaka", "Asia/Kolkata", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney"];

const Live = () => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const s = Math.floor(now / 1000).toString();
  return (
    <div className="lab-panel flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <p className="lab-panel-title">Current Unix time</p>
        <p className="mt-1 font-mono text-2xl tabular-nums text-mist-100">{s}</p>
      </div>
      <div className="flex gap-1">
        <CopyButton value={s} label="Copy seconds" />
        <CopyButton value={() => Date.now().toString()} label="Copy ms" />
      </div>
    </div>
  );
};

const TimestampConverter = () => {
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [input, setInput] = useState("");
  const [unit, setUnit] = useState<Unit | "auto">("auto");
  const [zone, setZone] = useState("UTC");

  const parsed = useMemo(() => {
    if (!input.trim()) return null;
    try {
      return { ok: true as const, ...parseTimeInput(input, unit) };
    } catch (e) {
      return { ok: false as const, error: (e as Error).message };
    }
  }, [input, unit]);

  const rows = parsed?.ok
    ? (() => {
        const ms = parsed.ms;
        const d = new Date(ms);
        const start = Date.UTC(d.getUTCFullYear(), 0, 0);
        return [
          { k: "Detected", v: parsed.detected === "date" ? "Date string" : { s: "Seconds", ms: "Milliseconds", us: "Microseconds", ns: "Nanoseconds" }[parsed.detected] },
          { k: "ISO 8601 (UTC)", v: d.toISOString() },
          { k: "RFC 2822", v: d.toUTCString() },
          { k: `Local (${localZone})`, v: formatInZone(ms, localZone) },
          { k: zone, v: formatInZone(ms, zone) },
          { k: "Relative", v: relative(ms) },
          { k: "Unix seconds", v: Math.floor(ms / 1000).toString() },
          { k: "Unix milliseconds", v: Math.round(ms).toString() },
          { k: "ISO week · day of year", v: `W${isoWeek(ms)} · ${Math.floor((ms - start) / 86400000)}` },
        ];
      })()
    : [];

  return (
    <>
      <Live />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_1fr]">
        <div className="lab-panel space-y-4 p-4">
          <TextField label="Timestamp or date" value={input} onChange={setInput} placeholder="1767225600 or 2026-01-01T00:00:00Z" hint="Epoch number in s/ms/µs/ns, or any ISO 8601 / RFC 2822 date." />
          <div>
            <p className="lab-label">Numeric unit</p>
            <Segmented label="Numeric unit" size="sm" value={unit} onChange={setUnit} options={[{ value: "auto", label: "Auto" }, { value: "s", label: "s" }, { value: "ms", label: "ms" }, { value: "us", label: "µs" }, { value: "ns", label: "ns" }]} />
          </div>
          <SelectBox label="Also show in" value={zone} onChange={setZone} options={ZONES.map((z) => ({ value: z, label: z }))} />
          <button type="button" className="lab-btn-ghost border-white/10" onClick={() => setInput(Math.floor(Date.now() / 1000).toString())}>
            Use current time
          </button>
        </div>
        <ToolOutput
          label="Conversions"
          isEmpty={!parsed}
          empty="Enter a timestamp or date — results update as you type."
          error={parsed && !parsed.ok ? <Notice tone="error">{parsed.error}</Notice> : undefined}
          actions={parsed?.ok && <CopyButton value={rows.map((r) => `${r.k}: ${r.v}`).join("\n")} label="Copy all" />}
        >
          <KeyValue rows={rows} />
        </ToolOutput>
      </div>
      <ToolGuide
        steps={["Type an epoch timestamp — the unit is detected from its length — or a date string.", "Override the unit if detection guesses wrong (e.g. very old dates).", "Results show UTC, your local zone, another zone of your choice and relative time."]}
        example={"1767225600 → 2026-01-01T00:00:00.000Z"}
        onExample={() => setInput("1767225600")}
      />
    </>
  );
};

export default TimestampConverter;
