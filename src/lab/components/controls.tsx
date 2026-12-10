import { useId, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------------- Form controls ---------------- */

export const Field = ({ label, hint, error, children, className, htmlFor }: { label: string; hint?: ReactNode; error?: string | null; children: ReactNode; className?: string; htmlFor?: string }) => (
  <div className={className}>
    <label className="lab-label" htmlFor={htmlFor}>
      {label}
    </label>
    {children}
    {error ? (
      <p className="mt-1 text-[12px] text-red-300" role="alert">
        {error}
      </p>
    ) : hint ? (
      <p className="lab-hint">{hint}</p>
    ) : null}
  </div>
);

export const TextField = ({
  label,
  hint,
  error,
  value,
  onChange,
  placeholder,
  type = "text",
  className,
  inputClassName,
  autoComplete = "off",
  onEnter,
  maxLength = 2048,
  ...rest
}: {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  className?: string;
  inputClassName?: string;
  autoComplete?: string;
  onEnter?: () => void;
  maxLength?: number;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) => {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} className={className} htmlFor={id}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && onEnter) {
            e.preventDefault();
            onEnter();
          }
        }}
        placeholder={placeholder}
        autoComplete={autoComplete}
        spellCheck={false}
        autoCapitalize="off"
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        className={cn("lab-input", inputClassName)}
        {...rest}
      />
    </Field>
  );
};

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
  size = "md",
}: {
  value: T;
  onChange: (v: NoInfer<T>) => void;
  options: { value: NoInfer<T>; label: ReactNode; title?: string }[];
  label: string;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-night-900/70 p-1", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-lg font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500",
              size === "sm" ? "px-2.5 py-1 text-[12px]" : "px-3 py-1.5 text-[12.5px]",
              active ? "bg-mist-100 text-night-900 shadow-sm" : "text-mist-300 hover:bg-white/[0.06] hover:text-mist-100",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export const Toggle = ({ checked, onChange, label, hint, className }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; hint?: string; className?: string }) => {
  const id = useId();
  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-5 w-9 shrink-0 rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500",
          checked ? "border-flare-500/60 bg-flare-500/80" : "border-white/15 bg-night-600",
        )}
      >
        <span className={cn("absolute left-0 top-0.5 h-3.5 w-3.5 rounded-full bg-mist-100 transition-transform duration-200", checked ? "translate-x-[18px]" : "translate-x-0.5")} />
      </button>
      <label htmlFor={id} className="cursor-pointer select-none text-[13px] leading-snug text-mist-200">
        {label}
        {hint && <span className="block text-[12px] text-mist-400">{hint}</span>}
      </label>
    </div>
  );
};

export function SelectBox<T extends string>({ label, value, onChange, options, className }: { label: string; value: T; onChange: (v: NoInfer<T>) => void; options: { value: NoInfer<T>; label: string }[]; className?: string }) {
  const id = useId();
  return (
    <Field label={label} className={className} htmlFor={id}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className="lab-input cursor-pointer pr-8 font-sans">
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-night-800">
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export const Range = ({ label, value, onChange, min, max, step = 1, unit = "" }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; unit?: string }) => {
  const id = useId();
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-[12.5px] font-medium text-mist-200">
          {label}
        </label>
        <span className="font-mono text-[12px] text-mist-300">
          {value}
          {unit}
        </span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="lab-range" />
    </div>
  );
};

/* ---------------- Actions ---------------- */

export const RunButton = ({ children, loading, disabled, onClick, type = "button", className }: { children: ReactNode; loading?: boolean; disabled?: boolean; onClick?: () => void; type?: "button" | "submit"; className?: string }) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={cn(
      "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-mist-100 px-4 text-[13.5px] font-semibold text-night-900 transition-[background-color,box-shadow,transform] duration-200 hover:bg-white hover:shadow-[0_10px_30px_-14px_rgba(255,255,255,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
  >
    {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
    {children}
  </button>
);

/* ---------------- Feedback ---------------- */

const noticeStyles = {
  error: { cls: "border-red-400/25 bg-red-400/[0.06] text-red-200", Icon: XCircle },
  warn: { cls: "border-amber-400/25 bg-amber-400/[0.06] text-amber-100", Icon: AlertTriangle },
  info: { cls: "border-white/10 bg-white/[0.03] text-mist-200", Icon: Info },
  success: { cls: "border-emerald-400/25 bg-emerald-400/[0.06] text-emerald-100", Icon: CheckCircle2 },
};

export const Notice = ({ tone = "info", title, children, className }: { tone?: keyof typeof noticeStyles; title?: string; children?: ReactNode; className?: string }) => {
  const { cls, Icon } = noticeStyles[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex gap-2.5 rounded-xl border px-3.5 py-3 text-[13px] leading-relaxed", cls, className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn(title && "mt-0.5 opacity-90")}>{children}</div>}
      </div>
    </div>
  );
};

export type ChipStatus = "pass" | "warn" | "fail" | "error" | "info";
export const StatusChip = ({ status, children }: { status: ChipStatus; children?: ReactNode }) => (
  <span className={cn("lab-chip shrink-0", `lab-chip-${status}`)}>{children ?? status}</span>
);

export const Stat = ({ label, value, mono = true }: { label: string; value: ReactNode; mono?: boolean }) => (
  <div className="rounded-xl border border-white/[0.06] bg-night-900/60 px-3 py-2.5">
    <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-mist-400">{label}</div>
    <div className={cn("mt-1 break-all text-[14px] text-mist-100", mono && "font-mono")}>{value}</div>
  </div>
);

/** Two-column definition list with per-row copy. */
export const KeyValue = ({ rows, className }: { rows: { k: string; v: ReactNode; mono?: boolean }[]; className?: string }) => (
  <dl className={cn("divide-y divide-white/[0.05]", className)}>
    {rows.map((r) => (
      <div key={r.k} className="grid grid-cols-1 gap-1 px-3.5 py-2.5 sm:grid-cols-[minmax(120px,190px)_1fr] sm:gap-4">
        <dt className="text-[12.5px] text-mist-400">{r.k}</dt>
        <dd className={cn("min-w-0 break-words text-[13px] text-mist-100", r.mono !== false && "font-mono")}>{r.v}</dd>
      </div>
    ))}
  </dl>
);

/* ---------------- Guide ---------------- */

export const ToolGuide = ({ steps, example, onExample, notes }: { steps: string[]; example?: string; onExample?: () => void; notes?: ReactNode }) => (
  <section aria-label="How to use this tool" className="grid gap-4 rounded-2xl border border-white/[0.06] bg-night-800/50 p-5 md:grid-cols-[1.4fr_1fr]">
    <div>
      <h2 className="lab-panel-title mb-3">How to use</h2>
      <ol className="space-y-1.5 text-[13px] leading-relaxed text-mist-300">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-2.5">
            <span className="font-mono text-[11px] leading-[1.6rem] text-flare-400">{String(i + 1).padStart(2, "0")}</span>
            <span className="pt-[3px]">{s}</span>
          </li>
        ))}
      </ol>
      {notes && <div className="mt-3 text-[12.5px] leading-relaxed text-mist-400">{notes}</div>}
    </div>
    {(example || onExample) && (
      <div>
        <h2 className="lab-panel-title mb-3">Example</h2>
        {example && <pre tabIndex={0} className="lab-scroll max-h-40 overflow-auto rounded-xl border border-white/[0.06] bg-night-900/70 p-3 font-mono text-[12px] leading-relaxed text-mist-300">{example}</pre>}
        {onExample && (
          <button type="button" onClick={onExample} className="lab-btn-ghost mt-2 border-white/10">
            Load example
          </button>
        )}
      </div>
    )}
  </section>
);

/** Required acknowledgement before any server check that contacts a target host. */
export const AuthorizationCheck = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <Toggle
    checked={checked}
    onChange={onChange}
    label="I own this domain or am authorised to test it."
    hint="Only use these diagnostics on systems you control or have permission to assess."
  />
);
