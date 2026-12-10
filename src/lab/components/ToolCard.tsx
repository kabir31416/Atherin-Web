import { Link } from "react-router-dom";
import { ArrowUpRight, Star } from "lucide-react";
import { categoryById, type ToolMeta } from "../registry";
import { categoryIcon } from "./category-icons";
import { PrivacyBadge } from "./PrivacyBadge";
import { cn } from "@/lib/utils";

interface Props {
  tool: ToolMeta;
  favorite: boolean;
  onToggleFavorite: (slug: string) => void;
}

const ToolCard = ({ tool, favorite, onToggleFavorite }: Props) => {
  const Icon = categoryIcon[tool.category];
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-white/[0.07] bg-night-800/70 p-5 shadow-soft transition-[transform,border-color,background-color,box-shadow] duration-300 ease-out-expo hover:-translate-y-0.5 hover:border-white/[0.15] hover:bg-night-700/80 hover:shadow-lift focus-within:border-white/[0.2]">
      {/* hairline accent on hover */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-flare-500/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] bg-night-900/80 text-mist-200 transition-colors group-hover:text-flare-400">
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <button
          type="button"
          onClick={() => onToggleFavorite(tool.slug)}
          aria-pressed={favorite}
          aria-label={favorite ? `Remove ${tool.name} from favourites` : `Add ${tool.name} to favourites`}
          className={cn(
            "relative z-[2] grid h-8 w-8 place-items-center rounded-lg text-mist-400 transition-colors hover:bg-white/[0.06] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500",
            favorite && "text-flare-400 hover:text-flare-300",
          )}
        >
          <Star className={cn("h-4 w-4", favorite && "fill-current")} aria-hidden="true" />
        </button>
      </div>
      <h3 className="mt-4 font-display text-[16.5px] font-semibold tracking-[-0.01em] text-mist-100">
        <Link to={`/tools/${tool.slug}`} className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-flare-500">
          {tool.name}
        </Link>
      </h3>
      <p className="mt-1.5 flex-1 text-[13.5px] leading-relaxed text-mist-300">{tool.summary}</p>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-mist-400">{categoryById(tool.category)?.name}</span>
        <span className="flex items-center gap-2">
          <PrivacyBadge processing={tool.processing} compact />
          <ArrowUpRight className="h-4 w-4 text-mist-400 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-mist-100" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
};

export default ToolCard;
