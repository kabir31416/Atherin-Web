import type { ServiceGroupId } from "@/data/services";

/** Each discipline gets its own light colour, so the grid reads as a spectrum. */
export const groupHue: Record<ServiceGroupId, string> = {
  software: "255,116,61",
  web: "143,107,255",
  mobile: "255,79,154",
  cloud: "61,139,255",
  automation: "255,116,61",
  enterprise: "143,107,255",
};
