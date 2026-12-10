import { useId, useMemo, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  actions?: ReactNode;
  error?: string | null;
  /** Show line numbers (code input) */
  gutter?: boolean;
  /** Hard cap to keep the UI responsive; enforced, not silently truncated */
  maxLength?: number;
  mono?: boolean;
  className?: string;
  /** Mark sensitive values so password managers / spellcheck leave them alone */
  sensitive?: boolean;
  footer?: ReactNode;
}

/** Code-editor style input panel. Content stays in component state only. */
const ToolInput = ({ label, value, onChange, placeholder, rows = 12, actions, error, gutter = true, maxLength = 2_000_000, mono = true, className, sensitive, footer }: Props) => {
  const id = useId();
  const gutterRef = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => (gutter ? Math.max(1, value.split("\n").length) : 0), [value, gutter]);
  const tooLong = value.length >= maxLength;
  return (
    <div className={cn("lab-panel flex min-w-0 flex-col", className)}>
      <div className="lab-panel-head">
        <label htmlFor={id} className="lab-panel-title">
          {label}
        </label>
        <div className="flex flex-wrap items-center gap-1">{actions}</div>
      </div>
      <div className="lab-code flex-1">
        {gutter && (
          <div ref={gutterRef} aria-hidden="true" className="lab-gutter overflow-hidden" style={{ minWidth: `${String(lines).length + 2.2}ch` }}>
            {Array.from({ length: Math.min(lines, 5000) }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
        )}
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
          onScroll={(e) => {
            if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
          }}
          placeholder={placeholder}
          rows={rows}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          data-1p-ignore={sensitive || undefined}
          data-lpignore={sensitive || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className={cn("lab-scroll overflow-auto", gutter ? "whitespace-pre" : "whitespace-pre-wrap break-all", !mono && "font-sans")}
          style={{ minHeight: `${rows * 1.6 + 1.5}em` }}
        />
      </div>
      {(error || tooLong || footer) && (
        <div className="border-t border-white/[0.06] px-3.5 py-2 text-[12px]">
          {error && (
            <p id={`${id}-err`} role="alert" className="text-red-300">
              {error}
            </p>
          )}
          {tooLong && <p className="text-amber-300">Input reached the {maxLength.toLocaleString()} character limit.</p>}
          {footer}
        </div>
      )}
    </div>
  );
};

export default ToolInput;
