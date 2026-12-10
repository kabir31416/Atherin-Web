import { useCallback, useEffect, useRef, useState } from "react";
import { LabApiError, labRequest } from "../api";

/** Runs a Lab API check with loading / error state and cancels stale requests. */
export const useLabCheck = <T,>(endpoint: string) => {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<LabApiError | Error | null>(null);
  const [loading, setLoading] = useState(false);
  const ctrl = useRef<AbortController | null>(null);

  useEffect(() => () => ctrl.current?.abort(), []);

  const run = useCallback(
    async (body: Record<string, unknown>) => {
      ctrl.current?.abort();
      const c = new AbortController();
      ctrl.current = c;
      setLoading(true);
      setError(null);
      setData(null);
      try {
        const res = await labRequest<T>(endpoint, body, c.signal);
        if (!c.signal.aborted) setData(res);
        return res;
      } catch (e) {
        if (!c.signal.aborted) setError(e as Error);
        return null;
      } finally {
        if (ctrl.current === c) setLoading(false);
      }
    },
    [endpoint],
  );

  const reset = useCallback(() => {
    ctrl.current?.abort();
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, error, loading, run, reset };
};
