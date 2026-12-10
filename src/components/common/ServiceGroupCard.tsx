import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { ServiceGroup } from "@/data/services";
import { servicesInGroup } from "@/data/services";
import { useTilt } from "@/hooks/use-tilt";
import { groupHue } from "@/lib/group-hue";
import { cn } from "@/lib/utils";

interface Props {
  group: ServiceGroup;
  /** default: standard card · wide: image beside copy · dark: featured (gradient edge, extra light) */
  variant?: "default" | "wide" | "dark";
  className?: string;
}

/** Service group card: 3D render, number, title, included services, explore link. */
const ServiceGroupCard = ({ group, variant = "default", className }: Props) => {
  const ref = useTilt<HTMLAnchorElement>(5);
  const featured = variant === "dark";
  const wide = variant === "wide" || featured;
  const items = servicesInGroup(group.id);
  const hue = groupHue[group.id];

  return (
    <Link
      ref={ref}
      to={`/services#${group.id}`}
      className={cn(
        "tilt spotlight group flex h-full overflow-hidden rounded-[28px] border border-white/[0.07] bg-night-700/70 p-7 shadow-soft backdrop-blur-sm transition-[border-color,background-color] duration-500 hover:border-white/[0.12] hover:bg-night-700 sm:p-9",
        featured && "border-aura bg-night-800",
        wide ? "flex-col gap-8 md:flex-row md:items-center" : "flex-col",
        className,
      )}
    >
      {/* Coloured light behind the object */}
      <div
        className={cn(
          "pointer-events-none absolute -z-10 rounded-full opacity-60 transition-opacity duration-700 group-hover:opacity-100",
          wide ? "right-[4%] top-1/2 h-[26rem] w-[26rem] -translate-y-1/2" : "left-1/2 top-[-4rem] h-72 w-72 -translate-x-1/2",
        )}
        style={{ background: `radial-gradient(closest-side, rgba(${hue},0.28), transparent)` }}
        aria-hidden="true"
      />
      {featured && (
        <div className="bg-grid absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_70%_50%,#000,transparent_70%)]" aria-hidden="true" />
      )}

      <div className={cn("relative z-[2] flex flex-1 flex-col", wide && "md:order-1 md:max-w-md")}>
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs tracking-widest text-mist-400">{group.index}</span>
          <span
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-mist-100 transition-all duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-mist-100 group-hover:text-night-900"
            aria-hidden="true"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <h3 className="mt-6 text-2xl tracking-tight text-mist-100 sm:text-[28px]">{group.title}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-mist-300">{group.intro}</p>
        <ul className="mt-6 flex flex-wrap gap-1.5">
          {items.map((s) => (
            <li key={s.slug} className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1 text-[12px] text-mist-200">
              {s.title}
            </li>
          ))}
        </ul>
        <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium text-mist-100">
          <span className="h-px w-6 bg-mist-100/40 transition-all duration-500 group-hover:w-10 group-hover:bg-flare-500" aria-hidden="true" />
          Explore {group.title.toLowerCase()}
          <span className="sr-only"> services</span>
        </span>
      </div>

      <div className={cn("tilt-pop relative z-[2]", wide ? "md:order-2 md:flex-1" : "order-first -mx-2 -mt-2 mb-4")}>
        <img
          src={group.image}
          alt={group.imageAlt}
          width={640}
          height={640}
          loading="lazy"
          decoding="async"
          className={cn(
            "mx-auto object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)] transition-transform duration-700 ease-out-expo group-hover:-translate-y-2 group-hover:scale-[1.05]",
            wide ? "h-60 w-60 sm:h-80 sm:w-80" : "h-44 w-44 sm:h-48 sm:w-48",
          )}
        />
      </div>
    </Link>
  );
};

export default ServiceGroupCard;
