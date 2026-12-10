import { useCallback } from "react";
import { useLocalList } from "./use-local-list";
import { toolBySlug } from "../registry";

const FAV_KEY = "atherin-lab:favorites";
const RECENT_KEY = "atherin-lab:recent";
const MAX_RECENT = 8;

export interface RecentEntry {
  slug: string;
  at: number;
}

export const useFavorites = () => {
  const [list, update] = useLocalList<string>(FAV_KEY);
  const favorites = list.filter((s) => typeof s === "string" && toolBySlug(s));
  const isFavorite = (slug: string) => favorites.includes(slug);
  const toggle = useCallback(
    (slug: string) => update((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug])),
    [update],
  );
  return { favorites, isFavorite, toggle };
};

/** Recently opened tools — slug + timestamp only (no inputs, ever). */
export const useRecentTools = () => {
  const [list, update] = useLocalList<RecentEntry>(RECENT_KEY);
  const recent = list.filter((e) => e && typeof e.slug === "string" && toolBySlug(e.slug));
  const record = useCallback(
    (slug: string) => update((prev) => [{ slug, at: Date.now() }, ...prev.filter((e) => e?.slug !== slug)].slice(0, MAX_RECENT)),
    [update],
  );
  const clear = useCallback(() => update(() => []), [update]);
  return { recent, record, clear };
};
