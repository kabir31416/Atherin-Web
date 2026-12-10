import { Cpu, Server, Shuffle } from "lucide-react";
import type { Processing } from "../registry";
import { cn } from "@/lib/utils";

const processingLabel: Record<Processing, string> = {
  browser: "Browser Processing",
  server: "Server Processing",
  hybrid: "Browser + optional Server",
};

const icon = { browser: Cpu, server: Server, hybrid: Shuffle };

export const PrivacyBadge = ({ processing, compact, className }: { processing: Processing; compact?: boolean; className?: string }) => {
  const Icon = icon[processing];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em]",
        processing === "browser" && "border-emerald-400/25 bg-emerald-400/[0.06] text-emerald-300",
        processing === "server" && "border-flare-500/30 bg-flare-500/[0.07] text-flare-300",
        processing === "hybrid" && "border-sky-400/25 bg-sky-400/[0.06] text-sky-300",
        className,
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {compact ? (processing === "hybrid" ? "Hybrid" : processing === "browser" ? "Browser" : "Server") : processingLabel[processing]}
    </span>
  );
};

/** Full explanation panel shown on each tool page. */
export const PrivacyPanel = ({ processing, transmits }: { processing: Processing; transmits?: string }) => (
  <div className="rounded-2xl border border-white/[0.07] bg-night-800/70 p-4 text-[13px] leading-relaxed text-mist-300">
    <div className="mb-2 flex items-center gap-2">
      <PrivacyBadge processing={processing} />
    </div>
    {processing === "browser" && (
      <p>
        Runs entirely in your browser. Your input is never sent to Atherin or any third party, and it isn't saved — closing the tab
        clears it.
      </p>
    )}
    {processing !== "browser" && (
      <>
        <p>
          {processing === "hybrid"
            ? "Pasted content is analysed locally in your browser. Only when you choose to fetch a URL does the Atherin Lab API make one request on your behalf."
            : "This check needs network access a browser can't perform (DNS, TLS handshakes or cross-origin requests), so it runs on the Atherin Lab API."}
        </p>
        {transmits && (
          <p className="mt-2">
            <span className="text-mist-100">Sent to the server:</span> {transmits}
          </p>
        )}
        <p className="mt-2">Inputs aren't logged or stored. Requests to private, internal or reserved addresses are refused.</p>
      </>
    )}
  </div>
);
