import { cn } from "@/lib/utils";

interface TechBadgeProps {
  label: string;
  /** Kept for API compatibility — badges are dark */
  tone?: "light" | "dark";
  className?: string;
}

const TechBadge = ({ label, className }: TechBadgeProps) => (
  <span
    className={cn(
      "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[12px] tracking-tight text-mist-200 transition-colors hover:border-flare-500/50",
      className,
    )}
  >
    <span className="h-1 w-1 rounded-full bg-flare-500" aria-hidden="true" />
    {label}
  </span>
);

export default TechBadge;
