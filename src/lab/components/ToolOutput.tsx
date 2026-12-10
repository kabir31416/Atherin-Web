import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  label?: string;
  actions?: ReactNode;
  loading?: boolean;
  /** Error replaces the body */
  error?: ReactNode;
  /** Shown when there's nothing to display yet */
  empty?: ReactNode;
  isEmpty?: boolean;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** Result panel: handles loading / error / empty states consistently. */
const ToolOutput = ({ label = "Output", actions, loading, error, empty = "Run the tool to see results here.", isEmpty, children, className, bodyClassName }: Props) => (
  <section className={cn("lab-panel flex min-w-0 flex-col", className)} aria-label={label} aria-busy={loading || undefined}>
    <div className="lab-panel-head">
      <h2 className="lab-panel-title">{label}</h2>
      {!loading && !error && !isEmpty && <div className="flex flex-wrap items-center gap-1">{actions}</div>}
    </div>
    <div className={cn("relative flex min-h-[120px] flex-1 flex-col", bodyClassName)} aria-live="polite">
      {loading ? (
        <div className="flex h-full min-h-[160px] items-center justify-center gap-2 text-[13px] text-mist-300">
          <Loader2 className="h-4 w-4 animate-spin text-flare-400" aria-hidden="true" />
          Working…
        </div>
      ) : error ? (
        <div className="p-3.5">{error}</div>
      ) : isEmpty ? (
        <div className="flex h-full min-h-[160px] items-center justify-center px-6 text-center text-[13px] text-mist-400">{empty}</div>
      ) : (
        children
      )}
    </div>
  </section>
);

/** Read-only code block for textual output. */
export const CodeOutput = ({ value, className, wrap }: { value: string; className?: string; wrap?: boolean }) => (
  <pre
    tabIndex={0}
    className={cn(
      "lab-scroll m-0 max-h-[560px] flex-1 overflow-auto rounded-b-2xl bg-night-900/60 p-3 font-mono text-[12.5px] leading-[1.6] text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-flare-500/50",
      wrap ? "whitespace-pre-wrap break-all" : "whitespace-pre",
      className,
    )}
  >
    {value}
  </pre>
);

export default ToolOutput;
