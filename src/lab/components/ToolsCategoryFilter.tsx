import { categories, tools, type CategoryId } from "../registry";
import { categoryIcon } from "./category-icons";
import { cn } from "@/lib/utils";

interface Props {
  value: CategoryId | "all";
  onChange: (v: CategoryId | "all") => void;
}

const ToolsCategoryFilter = ({ value, onChange }: Props) => {
  const items = [{ id: "all" as const, name: "All tools", count: tools.length }, ...categories.map((c) => ({ id: c.id, name: c.name, count: tools.filter((t) => t.category === c.id).length }))];
  return (
    <div role="radiogroup" aria-label="Filter by category" className="lab-scroll -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {items.map((c) => {
        const active = value === c.id;
        const Icon = c.id === "all" ? null : categoryIcon[c.id];
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(c.id)}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500",
              active ? "border-mist-100 bg-mist-100 text-night-900" : "border-white/10 bg-night-800/60 text-mist-200 hover:border-white/25 hover:text-mist-100",
            )}
          >
            {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
            {c.name}
            <span className={cn("font-mono text-[11px]", active ? "text-night-900/60" : "text-mist-400")}>{c.count}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ToolsCategoryFilter;
