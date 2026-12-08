import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { ServiceGroup } from "@/data/services";
import { servicesInGroup } from "@/data/services";
import { useTilt } from "@/hooks/use-tilt";
import { cn } from "@/lib/utils";

interface Props {
  group: ServiceGroup;
  variant?: "default" | "wide" | "dark";
  className?: string;
}

/** Service group card: 3D render, number, title, included services, explore link. */
const ServiceGroupCard = ({ group, variant = "default", className }: Props) => {
  const ref = useTilt<HTMLAnchorElement>(5);
  const dark = variant === "dark";
  const wide = variant === "wide" || dark;
  const items = servicesInGroup(group.id);

  return (
    <Link
      ref={ref}
      to={`/services#${group.id}`}
      className={cn(
        "tilt group relative isolate flex h-full overflow-hidden rounded-[28px] border p-7 sm:p-9",
        dark
          ? "border-white/[0.06] bg-ink-900 text-white shadow-lift"
          : "border-black/[0.06] bg-white shadow-soft transition-shadow duration-500 hover:shadow-lift",
        wide ? "flex-col gap-8 md:flex-row md:items-center" : "flex-col",
        className,
      )}
    >
      {dark && (
        <>
          <div className="bg-grid-dark absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_at_70%_50%,#000,transparent_70%)]" aria-hidden="true" />
          <div
            className="absolute right-[10%] top-1/2 -z-10 h-80 w-80 -translate-y-1/2 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(232,117,50,0.28), transparent 65%)" }}
            aria-hidden="true"
          />
        </>
      )}

      <div className={cn("flex flex-1 flex-col", wide && "md:order-1 md:max-w-md")}>
        <div className="flex items-center justify-between">
          <span className={cn("font-mono text-xs tracking-widest", dark ? "text-silver-300" : "text-silver-500")}>{group.index}</span>
          <span
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-500",
              dark
                ? "border-white/15 group-hover:border-ember-500 group-hover:bg-ember-500 group-hover:text-ink-900"
                : "border-ink-900/10 group-hover:border-ink-900 group-hover:bg-ink-900 group-hover:text-white",
            )}
            aria-hidden="true"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <h3 className={cn("mt-6 text-2xl tracking-tight sm:text-[28px]", dark ? "text-white" : "text-ink-900")}>{group.title}</h3>
        <p className={cn("mt-3 text-[15px] leading-relaxed", dark ? "text-silver-300" : "text-muted-foreground")}>{group.intro}</p>
        <ul className="mt-6 flex flex-wrap gap-1.5">
          {items.map((s) => (
            <li
              key={s.slug}
              className={cn(
                "rounded-full border px-3 py-1 text-[12px]",
                dark ? "border-white/10 text-silver-200" : "border-ink-900/[0.08] bg-paper-50 text-ink-700",
              )}
            >
              {s.title}
            </li>
          ))}
        </ul>
        <span className={cn("mt-auto pt-8 text-sm font-medium", dark ? "text-white" : "text-ink-900")}>
          Explore {group.title.toLowerCase()}
          <span className="sr-only"> services</span>
        </span>
      </div>

      <div className={cn("tilt-pop relative", wide ? "md:order-2 md:flex-1" : "order-first -mx-2 -mt-2 mb-4")}>
        <img
          src={group.image}
          alt={group.imageAlt}
          width={640}
          height={640}
          loading="lazy"
          decoding="async"
          className={cn(
            "mx-auto object-contain transition-transform duration-700 ease-out-expo group-hover:-translate-y-2 group-hover:scale-[1.04]",
            wide ? "h-60 w-60 sm:h-80 sm:w-80" : "h-44 w-44 sm:h-48 sm:w-48",
          )}
        />
      </div>
    </Link>
  );
};

export default ServiceGroupCard;
