import { useEffect } from "react";
import ToolOutput from "../components/ToolOutput";
import LabError from "../components/LabError";
import CopyButton from "../components/CopyButton";
import { KeyValue, RunButton, ToolGuide } from "../components/controls";
import { useLabCheck } from "../hooks/use-lab-check";

const PublicIp = () => {
  const { data, error, loading, run } = useLabCheck<{ ip: string; version: 4 | 6 | null }>("ip");
  useEffect(() => {
    void run({});
  }, [run]);
  return (
    <>
      <ToolOutput label="Your public IP" loading={loading} isEmpty={!data && !error} error={error ? <LabError error={error} /> : undefined} actions={data && <CopyButton value={data.ip} />}>
        {data && (
          <div className="p-4">
            <p className="break-all font-mono text-[clamp(1.6rem,4vw,2.5rem)] text-mist-100">{data.ip}</p>
            <KeyValue
              className="mt-4 rounded-xl border border-white/[0.06]"
              rows={[
                { k: "Version", v: data.version ? `IPv${data.version}` : "unknown" },
                { k: "Connection", v: navigator.onLine ? "online" : "offline", mono: false },
              ]}
            />
          </div>
        )}
      </ToolOutput>
      <RunButton onClick={() => run({})} loading={loading}>
        Check again
      </RunButton>
      <ToolGuide
        steps={["The page asks the Atherin Lab API which address your request came from.", "If you're on a VPN or proxy, you'll see its exit address.", "Your address is returned to you only — it isn't logged or stored."]}
        notes="Your browser may connect over IPv6 or IPv4; the API reports whichever one it used."
      />
    </>
  );
};

export default PublicIp;
