import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import type { Plan } from "@/data/plans";
import { cn } from "@/lib/utils";

const PlanCard = ({ plan }: { plan: Plan }) => {
  const featured = plan.highlighted;
  return (
    <div
      className={cn(
        "spotlight relative flex h-full flex-col overflow-hidden rounded-3xl border p-8 sm:p-9",
        featured ? "border-aura border-transparent bg-night-700 shadow-lift" : "border-white/[0.07] bg-night-700/60",
      )}
    >
      {featured && (
        <div
          className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full"
          style={{ background: "radial-gradient(closest-side, rgba(255,116,61,0.32), rgba(143,107,255,0.12) 60%, transparent)" }}
          aria-hidden="true"
        />
      )}
      <div className="relative z-[2] flex items-center justify-between">
        <h3 className="text-xl text-mist-100">{plan.name}</h3>
        {featured && (
          <span className="btn-aura rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-night-900">Most popular</span>
        )}
      </div>
      <p className="relative z-[2] mt-3 text-[15px] leading-relaxed text-mist-300">{plan.description}</p>
      <p className="relative z-[2] mt-8 flex items-baseline gap-2">
        <span className={cn("font-display text-5xl font-semibold tracking-tight", featured ? "text-gradient-silver" : "text-mist-100")}>
          {plan.price}
        </span>
        <span className="font-mono text-xs uppercase tracking-widest text-mist-400">/ {plan.period}</span>
      </p>
      <ul className="relative z-[2] mt-8 flex-1 space-y-3 border-t border-white/[0.08] pt-8">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-[15px] text-mist-200">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-flare-400" aria-hidden="true" />
            {f}
          </li>
        ))}
      </ul>
      <div className="relative z-[2] mt-10 flex flex-col gap-2">
        <Button asChild variant={featured ? "accent" : "outline"} size="lg" className="w-full">
          <Link to={`/contact?service=${encodeURIComponent("Hosting plan")}&plan=${encodeURIComponent(plan.name)}`}>
            Choose {plan.name}
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default PlanCard;
