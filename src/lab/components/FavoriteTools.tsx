import { Star } from "lucide-react";
import { useFavorites } from "../hooks/use-lab-prefs";
import { toolBySlug } from "../registry";
import ToolCard from "./ToolCard";

const FavoriteTools = () => {
  const { favorites, toggle } = useFavorites();
  if (!favorites.length) return null;
  return (
    <section aria-labelledby="lab-favs">
      <h2 id="lab-favs" className="lab-panel-title mb-3">
        <Star className="h-3.5 w-3.5 fill-flare-500 text-flare-500" aria-hidden="true" /> Favourites
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {favorites.map((s) => {
          const t = toolBySlug(s)!;
          return <ToolCard key={s} tool={t} favorite onToggleFavorite={toggle} />;
        })}
      </div>
    </section>
  );
};

export default FavoriteTools;
