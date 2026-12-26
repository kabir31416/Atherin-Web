/** Panel API client. Same-origin, cookie session; every write carries the CSRF header. */

const BASE = (import.meta.env.VITE_PANEL_API_BASE as string | undefined) || "/api/panel";

export class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;
  constructor(status: number, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export const api = async <T = unknown>(method: "GET" | "POST" | "PUT" | "DELETE", path: string, body?: unknown): Promise<T> => {
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method,
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
        ...(method !== "GET" ? { "X-Atherin-Panel": "1" } : {}),
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the panel server. Check your connection and try again.");
  }
  const text = await res.text();
  let json: { error?: string; fields?: Record<string, string> } | null = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* not JSON — e.g. a proxy error page */
  }
  if (!res.ok) {
    if (res.status === 401 && path !== "/login") window.dispatchEvent(new Event("panel:unauthorized"));
    const msg =
      json?.error ??
      (res.status === 404 || res.status === 502 || res.status === 503 || res.status === 504
        ? "The panel server isn't running or isn't reachable."
        : `Request failed (${res.status}).`);
    throw new ApiError(res.status, msg, json?.fields);
  }
  return json as T;
};

export const csvUrl = (params: URLSearchParams) => `${BASE}/documents.csv?${params.toString()}`;
