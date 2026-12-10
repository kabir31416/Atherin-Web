import type { ReactNode } from "react";
import Reveal from "./Reveal";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  /** Render as h1 on inner-page heroes */
  as?: "h1" | "h2";
  /** Kept for API compatibility — the system is dark-first */
  tone?: "light" | "dark";
  /** Title scale */
  size?: "lg" | "xl";
  className?: string;
  action?: ReactNode;
}

const SectionHeading = ({
  index,
  eyebrow,
  title,
  description,
  align = "left",
  as: Heading = "h2",
  size = "lg",
  className,
  action,
}: SectionHeadingProps) => (
  <Reveal
    variant="blur"
    className={cn(
      "flex flex-col gap-6",
      align === "center" ? "mx-auto max-w-3xl items-center text-center" : "lg:flex-row lg:items-end lg:justify-between",
      className,
    )}
  >
    <div className={cn("flex flex-col gap-5", align === "center" ? "items-center" : "max-w-3xl")}>
      <span className="eyebrow">
        <span className="eyebrow-dot" aria-hidden="true" />
        {index && <span className="text-mist-100">{index}</span>}
        {index && <span aria-hidden="true">/</span>}
        {eyebrow}
      </span>
      <Heading className={cn(size === "xl" ? "text-display-xl" : "text-display-lg", "text-mist-100")}>{title}</Heading>
      {description && <p className="max-w-2xl text-base leading-relaxed text-mist-300 sm:text-lg">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </Reveal>
);

export default SectionHeading;
