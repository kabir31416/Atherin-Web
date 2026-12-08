import { cn } from "@/lib/utils";

interface TechBadgeProps {
  label: string;
  tone?: "light" | "dark";
  className?: string;
}

const TechBadge = ({ label, tone = "light", className }: TechBadgeProps) => (
  <span
    className={cn(
      "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[12px] tracking-tight transition-colors",
      tone === "light"
        ? "border-black/[0.08] bg-white text-ink-800 hover:border-ember-500/40"
        : "border-white/10 bg-white/[0.04] text-silver-200 hover:border-ember-500/50",
      className,
    )}
  >
    <span className="h-1 w-1 rounded-full bg-ember-500" aria-hidden="true" />
    {label}
  </span>
);

export default TechBadge;
