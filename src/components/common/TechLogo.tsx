import { techLogos } from "@/data/tech-logos";
import { cn } from "@/lib/utils";

/** Monochrome technology mark; falls back to a monogram when no logo exists. */
const TechLogo = ({ name, className }: { name: string; className?: string }) => {
  const path = techLogos[name];
  if (!path) {
    return (
      <span className={cn("flex items-center justify-center font-mono text-[11px] font-medium uppercase tracking-wider", className, "text-silver-500")} aria-hidden="true">
        {name.slice(0, 2)}
      </span>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d={path} />
    </svg>
  );
};

export default TechLogo;
