import { useState } from "react";
import ToolOutput from "../components/ToolOutput";
import TargetForm from "../components/TargetForm";
import LabError from "../components/LabError";
import { KeyValue, Notice, SelectBox, Stat, StatusChip, ToolGuide } from "../components/controls";
import { useLabCheck } from "../hooks/use-lab-check";

interface Cert {
  subject: Record<string, string>;
  issuer: Record<string, string>;
  subjectAltName: string[];
  validFrom: string;
  validTo: string;
  serialNumber: string;
  fingerprint256: string;
  bits?: number;
  keyType?: string;
  ca: boolean;
}
interface Resp {
  host: string;
  port: number;
  address: string;
  ms: number;
  authorized: boolean;
  authorizationError: string | null;
  hostnameMatch: boolean;
  hostnameError: string | null;
  protocol: string | null;
  cipher: { name: string; standardName?: string; version: string };
  alpn: string | null;
  daysRemaining: number;
  expired: boolean;
  notYetValid: boolean;
  chain: Cert[];
}

const name = (o: Record<string, string>) => o.CN || o.O || Object.values(o)[0] || "—";
const PORTS = ["443", "8443", "465", "993", "995", "636", "853"];

const SslChecker = () => {
  const [host, setHost] = useState("");
  const [port, setPort] = useState("443");
  const { data, error, loading, run } = useLabCheck<Resp>("ssl");
  const leaf = data?.chain[0];
  const trusted = data && data.authorized && data.hostnameMatch && !data.expired && !data.notYetValid;

  return (
    <>
      <TargetForm kind="domain" label="Hostname" placeholder="example.com" value={host} onChange={setHost} onSubmit={(v) => run({ host: v, port: Number(port) })} loading={loading} button="Check certificate" requireAuth>
        <SelectBox label="Port" value={port} onChange={setPort} options={PORTS.map((p) => ({ value: p, label: p }))} className="max-w-[160px]" />
      </TargetForm>
      <ToolOutput label="Certificate" loading={loading} isEmpty={!data && !error} empty="Enter a hostname to inspect its TLS certificate." error={error ? <LabError error={error} /> : undefined}>
        {data && leaf && (
          <div className="space-y-4 p-3.5">
            {trusted ? (
              <Notice tone="success" title="Valid and trusted">Certificate chains to a trusted root and matches {data.host}.</Notice>
            ) : (
              <Notice tone="error" title="Problems found">
                <ul className="list-disc pl-4">
                  {!data.authorized && <li>Not trusted: {data.authorizationError}</li>}
                  {!data.hostnameMatch && <li>{data.hostnameError}</li>}
                  {data.expired && <li>The certificate has expired.</li>}
                  {data.notYetValid && <li>The certificate is not valid yet.</li>}
                </ul>
              </Notice>
            )}
            {!data.expired && data.daysRemaining < 21 && <Notice tone="warn">Expires in {data.daysRemaining} days — renew soon.</Notice>}
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <Stat label="Expires in" value={data.expired ? "expired" : `${data.daysRemaining} days`} />
              <Stat label="Protocol" value={data.protocol ?? "—"} />
              <Stat label="Key" value={`${leaf.keyType ?? "?"}${leaf.bits ? ` ${leaf.bits}` : ""}`} />
              <Stat label="Handshake" value={`${data.ms} ms`} />
            </div>
            <KeyValue
              className="rounded-xl border border-white/[0.06]"
              rows={[
                { k: "Subject", v: name(leaf.subject) },
                { k: "Issuer", v: `${name(leaf.issuer)}${leaf.issuer.O && leaf.issuer.CN ? ` (${leaf.issuer.O})` : ""}` },
                { k: "Valid from", v: leaf.validFrom },
                { k: "Valid to", v: leaf.validTo },
                { k: "Names (SAN)", v: leaf.subjectAltName.map((s) => s.replace(/^DNS:/, "")).join(", ") || "—" },
                { k: "Cipher", v: data.cipher?.standardName || data.cipher?.name },
                { k: "ALPN", v: data.alpn ?? "none" },
                { k: "Serial", v: leaf.serialNumber },
                { k: "SHA-256", v: leaf.fingerprint256 },
                { k: "Connected to", v: `${data.address}:${data.port}` },
              ]}
            />
            <div>
              <p className="lab-panel-title mb-2">Chain ({data.chain.length})</p>
              <ol className="space-y-2">
                {data.chain.map((c, i) => (
                  <li key={c.fingerprint256} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] px-3 py-2 text-[12.5px]">
                    <span className="text-mist-100">
                      <span className="mr-2 font-mono text-mist-400">{i}</span>
                      {name(c.subject)} <span className="text-mist-400">← {name(c.issuer)}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      {c.ca && <StatusChip status="info">CA</StatusChip>}
                      <span className="font-mono text-[11.5px] text-mist-400">until {c.validTo.slice(0, 10)}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </ToolOutput>
      <ToolGuide
        steps={["Enter a hostname you own or are authorised to test and pick the port.", "The Lab API performs one TLS handshake (with SNI) and reads the certificate chain.", "Review trust, hostname match, expiry, protocol and key details."]}
        notes="Only the handshake is performed — no HTTP request is sent. Invalid certificates are still inspected so problems can be diagnosed."
      />
    </>
  );
};

export default SslChecker;
