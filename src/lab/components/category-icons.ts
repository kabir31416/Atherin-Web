import { Braces, Globe, KeyRound, Network, Palette, ShieldCheck, type LucideIcon } from "lucide-react";
import type { CategoryId } from "../registry";

export const categoryIcon: Record<CategoryId, LucideIcon> = {
  developer: Braces,
  auth: KeyRound,
  website: Globe,
  security: ShieldCheck,
  network: Network,
  design: Palette,
};
