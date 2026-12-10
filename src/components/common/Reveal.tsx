import type { CSSProperties, ElementType, ReactNode } from "react";
import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";

interface RevealProps {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Delay in ms, for staggering siblings */
  delay?: number;
  id?: string;
  /** Entrance style: lift (default), blur-in, or scale-in */
  variant?: "lift" | "blur" | "scale";
}

/** Fades & lifts its children in when they enter the viewport. */
const Reveal = ({ as: Tag = "div", children, className, delay = 0, id, variant = "lift" }: RevealProps) => {
  const ref = useReveal<HTMLElement>();
  return (
    <Tag
      ref={ref}
      id={id}
      className={cn("reveal", className)}
      data-variant={variant === "lift" ? undefined : variant}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
