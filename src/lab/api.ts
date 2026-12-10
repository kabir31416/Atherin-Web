/**
 * Client for the Atherin Lab API (server/lab). Only used by server / hybrid tools,
 * and only with the minimal input each check needs (a hostname or URL).
 */
const BASE = (import.meta.env.VITE_LAB_API_BASE as string | undefined)?.replace(/\/$/, "") || "/api/lab";

export class LabApiError extends Error {
  constructor(
    message: string,
    public kind: "unavailable" | "rate-limited" | "invalid" | "blocked" | "upstream" | "timeout",
    public status?: number,
  ) {
    super(message);
  }
}

export const labRequest = async <T,>(endpoint: string, body: Record<string, unknown>, signal?: AbortSignal): Promise<T> => {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(new DOMException("timeout", "TimeoutError")), 25_000);
  signal?.addEventListener("abort", () => ctrl.abort(signal.reason), { once: true });
  let res: Response;
  try {
    res = await fetch(`${BASE}/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
    });
  } catch (e) {
    if (signal?.aborted) throw e;
    if ((ctrl.signal.reason as DOMException | undefined)?.name === "TimeoutError") throw new LabApiError("The check took too long and was cancelled.", "timeout");
    throw new LabApiError("The Lab API is unreachable. Server-side checks are unavailable right now.", "unavailable");
  } finally {
    window.clearTimeout(timer);
  }
  const type = res.headers.get("content-type") || "";
  if (!type.includes("application/json")) {
    // e.g. static hosting returning index.html for /api/* — the API isn't deployed
    throw new LabApiError("The Lab API isn't available on this deployment, so server-side checks can't run.", "unavailable", res.status);
  }
  const data = (await res.json().catch(() => null)) as { error?: string; code?: string } | null;
  if (!res.ok) {
    const msg = data?.error || `Request failed (${res.status}).`;
    const kind =
      res.status === 429 ? "rate-limited" : res.status === 400 ? "invalid" : res.status === 403 ? "blocked" : res.status === 504 ? "timeout" : res.status === 503 ? "unavailable" : "upstream";
    throw new LabApiError(msg, kind, res.status);
  }
  return data as T;
};
