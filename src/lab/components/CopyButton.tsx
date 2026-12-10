import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  value: string | (() => string);
  label?: string;
  className?: string;
  disabled?: boolean;
}

/** Copies to the clipboard (local only) and confirms inline. */
const CopyButton = ({ value, label = "Copy", className, disabled }: Props) => {
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    const text = typeof value === "function" ? value() : value;
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("error");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1600);
  };
  return (
    <button type="button" onClick={copy} disabled={disabled} className={cn("lab-btn-ghost", className)} aria-live="polite">
      {state === "done" ? <Check className="text-emerald-400" /> : <Copy />}
      <span>{state === "done" ? "Copied" : state === "error" ? "Copy blocked" : label}</span>
    </button>
  );
};

export default CopyButton;
