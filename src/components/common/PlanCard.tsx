import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import type { Plan } from "@/data/plans";
import { cn } from "@/lib/utils";

const PlanCard = ({ plan }: { plan: Plan }) => {
  const dark = plan.highlighted;
  return (
    <div
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-3xl p-8 sm:p-9",
        dark ? "section-dark shadow-lift" : "surface",
      )}
    >
      {dark && (
        <>
          <div className="starfield absolute inset-0 -z-10 opacity-50" aria-hidden="true" />
          <div
            className="absolute -right-24 -top-24 -z-10 h-64 w-64 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(240,86,29,0.35), transparent 65%)" }}
            aria-hidden="true"
          />
        </>
      )}
      <div className="flex items-center justify-between">
        <h3 className={cn("text-xl", dark ? "text-white" : "text-ink-900")}>{plan.name}</h3>
        {dark && (
          <span className="rounded-full bg-ember-700 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white">
            Most popular
          </span>
        )}
      </div>
      <p className={cn("mt-3 text-[15px] leading-relaxed", dark ? "text-silver-300" : "text-muted-foreground")}>{plan.description}</p>
      <p className="mt-8 flex items-baseline gap-2">
        <span className={cn("font-display text-5xl font-semibold tracking-tight", dark ? "text-white" : "text-ink-900")}>
          {plan.price}
        </span>
        <span className={cn("font-mono text-xs uppercase tracking-widest", dark ? "text-silver-300" : "text-silver-500")}>
          / {plan.period}
        </span>
      </p>
      <ul className={cn("mt-8 flex-1 space-y-3 border-t pt-8", dark ? "border-white/10" : "border-ink-900/10")}>
        {plan.features.map((f) => (
          <li key={f} className={cn("flex items-start gap-3 text-[15px]", dark ? "text-silver-200" : "text-ink-700")}>
            <Check className={cn("mt-0.5 h-4 w-4 shrink-0", dark ? "text-ember-400" : "text-ember-600")} aria-hidden="true" />
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-col gap-2">
        <Button asChild variant={dark ? "accent" : "default"} size="lg" className="w-full">
          <Link to={`/contact?service=${encodeURIComponent("Hosting plan")}&plan=${encodeURIComponent(plan.name)}`}>
            Choose {plan.name}
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default PlanCard;
