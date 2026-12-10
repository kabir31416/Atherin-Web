import { useMemo, useState } from "react";
import ToolOutput from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import DownloadButton from "../components/DownloadButton";
import { KeyValue, Notice, TextField, ToolGuide } from "../components/controls";
import { calculateSubnet, splitSubnet } from "../lib/subnet";

const SubnetCalculator = () => {
  const [input, setInput] = useState("");
  const [split, setSplit] = useState("");

  const info = useMemo(() => {
    if (!input.trim()) return null;
    try {
      return { ok: true as const, v: calculateSubnet(input) };
    } catch (e) {
      return { ok: false as const, error: (e as Error).message };
    }
  }, [input]);

  const subnets = useMemo(() => {
    if (!info?.ok || !split.trim()) return null;
    try {
      const n = Number(split.replace("/", ""));
      if (!Number.isInteger(n)) throw new Error("Enter a prefix length, e.g. 26.");
      return { ok: true as const, ...splitSubnet(info.v, n) };
    } catch (e) {
      return { ok: false as const, error: (e as Error).message };
    }
  }, [info, split]);

  const v = info?.ok ? info.v : null;
  const rows = v
    ? [
        { k: "CIDR", v: v.cidr },
        { k: "Network", v: v.network },
        ...(v.broadcast ? [{ k: "Broadcast", v: v.broadcast }] : []),
        { k: v.version === 4 ? "Usable range" : "Address range", v: `${v.firstHost} – ${v.lastHost}` },
        ...(v.netmask ? [{ k: "Netmask", v: v.netmask }, { k: "Wildcard", v: v.wildcard! }, { k: "Binary mask", v: v.binaryMask! }] : []),
        { k: "Total addresses", v: v.totalAddresses.toLocaleString() },
        ...(v.version === 4 ? [{ k: "Usable hosts", v: v.usableHosts.toLocaleString() }] : []),
        ...(v.ipClass ? [{ k: "Class", v: v.ipClass }] : []),
        { k: "Address scope", v: v.scope, mono: false },
      ]
    : [];

  return (
    <>
      <div className="lab-panel grid gap-4 p-4 md:grid-cols-[1fr_220px]">
        <TextField label="IP address with prefix" value={input} onChange={setInput} placeholder="192.168.10.37/24 · 10.0.0.0/255.255.252.0 · 2001:db8:abcd::/48" hint="IPv4 or IPv6. A dotted netmask also works for IPv4." inputClassName="text-[14px]" error={info && !info.ok ? info.error : null} />
        <TextField label="Split into /" value={split} onChange={setSplit} placeholder={v ? String(Math.min(v.prefix + 2, v.version === 4 ? 32 : 128)) : "26"} hint="Optional: list equal subnets." error={subnets && !subnets.ok ? subnets.error : null} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <ToolOutput label="Network" isEmpty={!v} empty="Results update as you type." actions={v && <CopyButton value={rows.map((r) => `${r.k}: ${r.v}`).join("\n")} label="Copy all" />}>
          <KeyValue rows={rows} />
          {v?.version === 4 && v.prefix >= 31 && <Notice tone="info" className="m-3">/{v.prefix} has no network/broadcast reservation (RFC 3021 point-to-point or single host).</Notice>}
        </ToolOutput>
        <ToolOutput
          label={subnets?.ok ? `${subnets.count.toLocaleString()} subnets` : "Subnets"}
          isEmpty={!subnets?.ok}
          empty="Enter a longer prefix to split this network."
          actions={subnets?.ok && <DownloadButton data={subnets.shown.join("\n")} filename="subnets.txt" />}
        >
          {subnets?.ok && (
            <>
              {subnets.count > BigInt(subnets.shown.length) && <Notice tone="info" className="m-3">Showing the first {subnets.shown.length}.</Notice>}
              <ol tabIndex={0} className="lab-scroll max-h-[420px] overflow-auto px-3.5 py-2 font-mono text-[12.5px] text-mist-200">
                {subnets.shown.map((s, i) => (
                  <li key={s} className="flex gap-3 py-0.5">
                    <span className="w-8 text-right text-mist-400">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </>
          )}
        </ToolOutput>
      </div>
      <ToolGuide steps={["Enter an address with a prefix length (or IPv4 netmask).", "See the network, broadcast, usable host range, masks and scope.", "Optionally split the network into equal smaller subnets."]} example={"192.168.10.37/24 → 192.168.10.1 – 192.168.10.254 (254 hosts)"} onExample={() => { setInput("192.168.10.37/24"); setSplit("26"); }} />
    </>
  );
};

export default SubnetCalculator;
