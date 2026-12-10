// @ts-check
/** Sliding-window rate limiter + per-client and global concurrency caps (in-memory). */

export const createLimiter = ({ perMinute, maxConcurrentPerClient, maxConcurrentGlobal }) => {
  /** @type {Map<string, number[]>} */
  const hits = new Map();
  /** @type {Map<string, number>} */
  const active = new Map();
  let globalActive = 0;

  // Periodically drop idle clients so memory stays bounded
  const sweep = setInterval(() => {
    const cutoff = Date.now() - 60_000;
    for (const [k, v] of hits) {
      const kept = v.filter((t) => t > cutoff);
      if (kept.length) hits.set(k, kept);
      else hits.delete(k);
    }
  }, 60_000);
  sweep.unref?.();

  return {
    /** @returns {{ ok: true, release: () => void } | { ok: false, retryAfter: number, reason: string }} */
    acquire(client) {
      const now = Date.now();
      const list = (hits.get(client) ?? []).filter((t) => t > now - 60_000);
      if (list.length >= perMinute) {
        hits.set(client, list);
        return { ok: false, retryAfter: Math.ceil((list[0] + 60_000 - now) / 1000), reason: "Too many requests — please wait a minute." };
      }
      if ((active.get(client) ?? 0) >= maxConcurrentPerClient) return { ok: false, retryAfter: 2, reason: "Too many checks running at once." };
      if (globalActive >= maxConcurrentGlobal) return { ok: false, retryAfter: 5, reason: "The Lab API is busy — try again shortly." };
      list.push(now);
      hits.set(client, list);
      active.set(client, (active.get(client) ?? 0) + 1);
      globalActive++;
      let released = false;
      return {
        ok: true,
        release: () => {
          if (released) return;
          released = true;
          globalActive--;
          const n = (active.get(client) ?? 1) - 1;
          if (n <= 0) active.delete(client);
          else active.set(client, n);
        },
      };
    },
    stop: () => clearInterval(sweep),
  };
};
