import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, RotateCcw, Star } from "lucide-react";
import { categoryById, type ToolMeta } from "../registry";
import { PrivacyPanel } from "./PrivacyBadge";
import { useFavorites } from "../hooks/use-lab-prefs";
import { cn } from "@/lib/utils";

interface Props {
  tool: ToolMeta;
  onReset: () => void;
  children: ReactNode;
}

/** Page frame for a single tool: breadcrumb, title, privacy, favourite + reset. */
const ToolWorkspace = ({ tool, onReset, children }: Props) => {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(tool.slug);
  const category = categoryById(tool.category);
  return (
    <div className="min-w-0">
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex flex-wrap items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-mist-400">
          <li>
            <Link to="/tools" className="hover:text-mist-100">
              Dev Lab
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3 w-3" />
          </li>
          <li>
            <Link to={`/tools?category=${tool.category}`} className="hover:text-mist-100">
              {category?.name}
            </Link>
          </li>
        </ol>
      </nav>
      <header className="grid gap-5 xl:grid-cols-[1fr_minmax(280px,360px)] xl:items-start">
        <div>
          <h1 className="font-display text-[clamp(1.75rem,3.4vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-mist-100">{tool.name}</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-mist-300">{tool.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => toggle(tool.slug)}
              aria-pressed={fav}
              className={cn("lab-btn-ghost border-white/10", fav && "text-flare-300")}
            >
              <Star className={cn(fav && "fill-current")} />
              {fav ? "Favourited" : "Add to favourites"}
            </button>
            <button type="button" onClick={onReset} className="lab-btn-ghost border-white/10">
              <RotateCcw />
              Reset tool
            </button>
          </div>
        </div>
        <PrivacyPanel processing={tool.processing} transmits={tool.transmits} />
      </header>
      <div className="mt-8 space-y-6">{children}</div>
    </div>
  );
};

export default ToolWorkspace;
