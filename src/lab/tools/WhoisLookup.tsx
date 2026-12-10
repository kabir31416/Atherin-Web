import { useState } from "react";
import ToolOutput from "../components/ToolOutput";
import TargetForm from "../components/TargetForm";
import LabError from "../components/LabError";
import { KeyValue, Notice, StatusChip, ToolGuide } from "../components/controls";
import { useLabCheck } from "../hooks/use-lab-check";

interface Resp {
  domain: string;
  queried?: string;
  registered: boolean;
  rdapServer: string;
  ldhName?: string;
  unicodeName?: string;
  status?: string[];
  registered_at?: string;
  expires_at?: string;
  updated_at?: string;
  registrar?: { name?: string; ianaId?: string } | null;
  nameservers?: string[];
  dnssec?: boolean | null;
}

const d = (s?: string) => (s ? `${s.slice(0, 10)} (${new Date(s).toUTCString().slice(5, 16)})` : "—");

const WhoisLookup = () => {
  const [domain, setDomain] = useState("");
  const { data, error, loading, run } = useLabCheck<Resp>("whois");
  const days = data?.expires_at ? Math.floor((Date.parse(data.expires_at) - Date.now()) / 86400000) : null;

  return (
    <>
      <TargetForm kind="domain" label="Domain" placeholder="example.com" value={domain} onChange={setDomain} onSubmit={(v) => run({ domain: v })} loading={loading} button="Look up" />
      <ToolOutput label="Registration data" loading={loading} isEmpty={!data && !error} empty="Enter a domain to query its registry via RDAP." error={error ? <LabError error={error} /> : undefined}>
        {data &&
          (!data.registered ? (
            <Notice tone="info" className="m-3" title="Not found">
              The registry has no record of {data.domain} — it may be available to register.
            </Notice>
          ) : (
            <div className="space-y-3 p-3.5">
              {data.queried && data.queried !== data.domain && <Notice tone="info">Showing the registered domain {data.queried}.</Notice>}
              {days !== null && days < 30 && <Notice tone={days < 0 ? "error" : "warn"}>{days < 0 ? "Registration has expired." : `Expires in ${days} days.`}</Notice>}
              <KeyValue
                className="rounded-xl border border-white/[0.06]"
                rows={[
                  { k: "Domain", v: data.unicodeName && data.unicodeName !== data.ldhName ? `${data.unicodeName} (${data.ldhName})` : data.ldhName ?? data.domain },
                  { k: "Registrar", v: data.registrar?.name ? `${data.registrar.name}${data.registrar.ianaId ? ` · IANA ${data.registrar.ianaId}` : ""}` : "—" },
                  { k: "Registered", v: d(data.registered_at) },
                  { k: "Expires", v: d(data.expires_at) },
                  { k: "Last changed", v: d(data.updated_at) },
                  { k: "Name servers", v: data.nameservers?.join(", ") || "—" },
                  { k: "DNSSEC", v: data.dnssec === null || data.dnssec === undefined ? "unknown" : data.dnssec ? "signed" : "unsigned" },
                  { k: "Source", v: data.rdapServer },
                ]}
              />
              {data.status && data.status.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {data.status.map((s) => (
                    <StatusChip key={s} status={/lock|prohibited/.test(s) ? "pass" : /hold|redemption|pending/.test(s) ? "warn" : "info"}>
                      {s}
                    </StatusChip>
                  ))}
                </div>
              )}
            </div>
          ))}
      </ToolOutput>
      <ToolGuide
        steps={["Enter a domain (subdomains are resolved to the registered name).", "The Lab API finds the authoritative registry through IANA's RDAP bootstrap and queries it.", "Review registrar, dates, name servers, DNSSEC and EPP status codes."]}
        notes="RDAP is the modern, structured replacement for WHOIS. Some country-code TLDs don't publish RDAP yet; those return an explanatory message. Registrant contact details are not shown."
        example="atherin.cc"
        onExample={() => setDomain("atherin.cc")}
      />
    </>
  );
};

export default WhoisLookup;
