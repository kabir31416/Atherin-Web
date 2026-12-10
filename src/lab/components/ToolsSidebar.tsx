import { useState } from "react";
import { NavLink } from "react-router-dom";
import { ChevronDown, LayoutGrid, Star } from "lucide-react";
import { categories, toolBySlug, toolsInCategory } from "../registry";
import { categoryIcon } from "./category-icons";
import { useFavorites } from "../hooks/use-lab-prefs";
import { cn } from "@/lib/utils";

/** Tool navigator shown beside every tool workspace (collapsible on mobile). */
const ToolsSidebar = ({ current }: { current?: string }) => {
  const [open, setOpen] = useState(false);
  const { favorites } = useFavorites();
  return (
    <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="lab-sidebar-nav"
        className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-night-800/70 px-4 py-3 text-[13.5px] font-medium text-mist-100 lg:hidden"
      >
        <span className="inline-flex items-center gap-2">
          <LayoutGrid className="h-4 w-4 text-mist-400" aria-hidden="true" /> All tools
        </span>
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      <nav id="lab-sidebar-nav" aria-label="Developer Lab tools" className={cn("lab-scroll mt-2 overflow-y-auto rounded-2xl border border-white/[0.06] bg-night-800/50 p-2 lg:mt-0 lg:block lg:max-h-[calc(100vh-7rem)]", !open && "hidden")}>
        <NavLink to="/tools" end className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-mist-300 hover:bg-white/[0.04] hover:text-mist-100">
          <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" /> Directory
        </NavLink>
        {favorites.length > 0 && (
          <div className="mt-1 border-t border-white/[0.05] pt-2">
            <p className="flex items-center gap-1.5 px-2.5 pb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-mist-400">
              <Star className="h-3 w-3" aria-hidden="true" /> Favourites
            </p>
            <SidebarList slugs={favorites} current={current} onNavigate={() => setOpen(false)} />
          </div>
        )}
        {categories.map((c) => {
          const Icon = categoryIcon[c.id];
          return (
            <div key={c.id} className="mt-1 border-t border-white/[0.05] pt-2">
              <p className="flex items-center gap-1.5 px-2.5 pb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-mist-400">
                <Icon className="h-3 w-3" aria-hidden="true" /> {c.name}
              </p>
              <SidebarList slugs={toolsInCategory(c.id).map((t) => t.slug)} current={current} onNavigate={() => setOpen(false)} />
            </div>
          );
        })}
      </nav>
    </aside>
  );
};


const SidebarList = ({ slugs, current, onNavigate }: { slugs: string[]; current?: string; onNavigate: () => void }) => (
  <ul>
    {slugs.map((s) => {
      const t = toolBySlug(s)!;
      const active = s === current;
      return (
        <li key={s}>
          <NavLink
            to={`/tools/${s}`}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative block rounded-lg px-2.5 py-1.5 text-[13px] transition-colors",
              active ? "bg-white/[0.07] text-mist-100 before:absolute before:left-0 before:top-1.5 before:h-[calc(100%-12px)] before:w-[2px] before:rounded-full before:bg-flare-500" : "text-mist-300 hover:bg-white/[0.04] hover:text-mist-100",
            )}
          >
            {t.name}
          </NavLink>
        </li>
      );
    })}
  </ul>
);

export default ToolsSidebar;
