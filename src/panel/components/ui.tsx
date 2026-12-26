import { forwardRef, useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { STATUS_LABEL } from "../format";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const STATUS_TONE: Record<string, string> = {
  draft: "border-white/15 bg-white/[0.04] text-mist-300",
  sent: "border-aura-blue/40 bg-aura-blue/10 text-[#9cc3ff]",
  accepted: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  converted: "border-aura-violet/40 bg-aura-violet/10 text-[#c4b3ff]",
  declined: "border-white/15 bg-white/[0.04] text-mist-400 line-through decoration-white/30",
  expired: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  partial: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  paid: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  overdue: "border-red-400/50 bg-red-400/10 text-red-300",
  void: "border-white/10 bg-transparent text-mist-400 line-through decoration-white/30",
};

export const StatusBadge = ({ status, className }: { status: string; className?: string }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
      STATUS_TONE[status] ?? STATUS_TONE.draft,
      className,
    )}
  >
    <span aria-hidden className="size-1.5 rounded-full bg-current opacity-80" />
    {STATUS_LABEL[status] ?? status}
  </span>
);

export const PageHeader = ({ title, eyebrow, actions, children }: { title: ReactNode; eyebrow?: ReactNode; actions?: ReactNode; children?: ReactNode }) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
    <div className="min-w-0">
      {eyebrow && <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.18em] text-mist-400">{eyebrow}</p>}
      <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-mist-100 sm:text-3xl">{title}</h1>
      {children}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </header>
);

export const Card = ({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("rounded-2xl border border-white/[0.08] bg-night-800/70 p-5 sm:p-6", className)} {...rest}>
    {children}
  </div>
);

export const inputCls =
  "block w-full rounded-lg border border-white/[0.12] bg-night-900/80 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-500 transition-colors focus-visible:border-flare-500/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500/40 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-red-400/70";

interface FieldProps {
  label: ReactNode;
  error?: string;
  hint?: ReactNode;
  className?: string;
  children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => ReactNode;
}
/** Label + control + hint/error, wired for screen readers */
export const Field = ({ label, error, hint, className, children }: FieldProps) => {
  const id = useId();
  const descId = error || hint ? `${id}-desc` : undefined;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-[13px] font-medium text-mist-300">
        {label}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": descId })}
      {error ? (
        <p id={descId} className="text-xs text-red-300">
          {error}
        </p>
      ) : hint ? (
        <p id={descId} className="text-xs text-mist-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export const TextInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn(inputCls, "h-10", className)} {...p} />
));
TextInput.displayName = "TextInput";

export const TextArea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn(inputCls, "min-h-[88px] resize-y leading-relaxed", className)} {...p} />
));
TextArea.displayName = "TextArea";

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(({ className, children, ...p }, ref) => (
  <select
    ref={ref}
    className={cn(inputCls, "h-10 appearance-none pr-9", className)}
    style={{
      backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23A3A3B0' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
      backgroundSize: "16px",
      backgroundPosition: "right 10px center",
      backgroundRepeat: "no-repeat",
    }}
    {...p}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export const ErrorNote = ({ error, className }: { error?: unknown; className?: string }) =>
  error ? (
    <div role="alert" className={cn("rounded-xl border border-red-400/30 bg-red-400/[0.07] px-4 py-3 text-sm text-red-200", className)}>
      {error instanceof Error ? error.message : String(error)}
    </div>
  ) : null;

export const Empty = ({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.12] px-6 py-14 text-center">
    <p className="font-display text-lg font-medium text-mist-100">{title}</p>
    {children && <p className="mt-1 max-w-sm text-sm text-mist-400">{children}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const Spinner = ({ label = "Loading…" }: { label?: string }) => (
  <div role="status" className="flex items-center gap-3 py-16 text-sm text-mist-400 justify-center">
    <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-white/20 border-t-flare-500 motion-reduce:animate-none" />
    {label}
  </div>
);

export const Confirm = ({
  trigger,
  title,
  description,
  confirmLabel,
  destructive,
  onConfirm,
  open,
  onOpenChange,
}: {
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (o: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
}) => (
  <AlertDialog open={open} onOpenChange={onOpenChange}>
    {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
    <AlertDialogContent className="border-white/10 bg-night-800">
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription className="text-mist-300">{description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel className="rounded-full border-white/15 bg-transparent text-mist-100 hover:bg-white/[0.06]">Cancel</AlertDialogCancel>
        <AlertDialogAction
          onClick={onConfirm}
          className={cn("rounded-full", destructive ? "bg-red-500 text-white hover:bg-red-500/90" : "bg-mist-100 text-night-900 hover:bg-white")}
        >
          {confirmLabel}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

/** Money text input: shows taka, reports paisa (null while invalid) */
export const MoneyInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <div className="relative">
    <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-mist-400">
      Tk
    </span>
    <input ref={ref} inputMode="decimal" autoComplete="off" className={cn(inputCls, "h-10 pl-9 text-right tabular-nums", className)} {...p} />
  </div>
));
MoneyInput.displayName = "MoneyInput";
