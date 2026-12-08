import type { ReactNode } from "react";
import { useMagnetic } from "@/hooks/use-magnetic";

/** Wraps a CTA so it gently follows the pointer (desktop only). */
const Magnetic = ({ children, strength = 0.22, className }: { children: ReactNode; strength?: number; className?: string }) => {
  const ref = useMagnetic<HTMLDivElement>(strength);
  return (
    <div ref={ref} className={className ?? "inline-flex"}>
      {children}
    </div>
  );
};

export default Magnetic;
