import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { Service } from "@/data/services";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  service: Service;
  index: number;
  className?: string;
}

/** Compact service card linking to its detail block on /services. */
const ServiceCard = ({ service, index, className }: ServiceCardProps) => {
  const Icon = service.icon;
  return (
    <Link
      to={`/services#${service.slug}`}
      className={cn(
        "surface-interactive group relative flex h-full flex-col overflow-hidden p-7 sm:p-8",
        className,
      )}
    >
      {/* Corner orbit flourish revealed on hover */}
      <span
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full border border-ember-500/0 transition-all duration-700 group-hover:-right-10 group-hover:-top-10 group-hover:border-ember-500/30"
        aria-hidden="true"
      />
      <div className="flex items-start justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-paper-100 text-ink-900 ring-1 ring-black/[0.05] transition-colors duration-500 group-hover:bg-ink-900 group-hover:text-white">
          <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <span className="font-mono text-[11px] tracking-widest text-silver-500">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <h3 className="mt-10 text-xl tracking-tight text-ink-900">{service.title}</h3>
      <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted-foreground">{service.summary}</p>
      <span className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-ink-900">
        Learn more
        <ArrowUpRight
          className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember-600"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
};

export default ServiceCard;
