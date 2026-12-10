import { useCallback, useSyncExternalStore } from "react";

/**
 * Tiny localStorage-backed list store shared across components and tabs.
 * Only non-sensitive identifiers (tool slugs, timestamps) are ever stored —
 * never tool inputs or outputs.
 */
const listeners = new Map<string, Set<() => void>>();
const cache = new Map<string, { raw: string | null; value: unknown[] }>();

const read = <T,>(key: string): T[] => {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    /* storage disabled */
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T[];
  let value: T[] = [];
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    value = Array.isArray(parsed) ? parsed : [];
  } catch {
    value = [];
  }
  cache.set(key, { raw, value });
  return value;
};

const emit = (key: string) => listeners.get(key)?.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key && listeners.has(e.key)) emit(e.key);
  });
}

const EMPTY: never[] = [];

export const useLocalList = <T,>(key: string) => {
  const subscribe = useCallback(
    (cb: () => void) => {
      if (!listeners.has(key)) listeners.set(key, new Set());
      listeners.get(key)!.add(cb);
      return () => listeners.get(key)!.delete(cb);
    },
    [key],
  );
  const list = useSyncExternalStore(subscribe, () => read<T>(key), () => EMPTY as T[]);
  const write = useCallback(
    (next: T[]) => {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* quota / disabled — state simply won't persist */
      }
      emit(key);
    },
    [key],
  );
  /** Functional update against the latest stored value (safe in effects). */
  const update = useCallback((fn: (prev: T[]) => T[]) => write(fn(read<T>(key))), [key, write]);
  return [list, update] as const;
};
