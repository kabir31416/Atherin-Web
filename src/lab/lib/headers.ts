/* Security-header analysis. Input: response headers (lower-cased names). */

export type Status = "pass" | "warn" | "fail" | "info";

export interface HeaderCheck {
  header: string;
  status: Status;
  value?: string;
  message: string;
  weight: number;
}

export interface HeaderReport {
  checks: HeaderCheck[];
  score: number;
  grade: string;
}

const get = (h: Record<string, string | string[]>, k: string) => {
  const v = h[k];
  return Array.isArray(v) ? v.join(", ") : v;
};

export const analyzeSecurityHeaders = (headers: Record<string, string | string[]>, https: boolean): HeaderReport => {
  const c: HeaderCheck[] = [];
  const add = (header: string, status: Status, message: string, weight: number, value?: string) => c.push({ header, status, message, weight, value });

  // HSTS
  const hsts = get(headers, "strict-transport-security");
  if (!https) add("Strict-Transport-Security", "fail", "Final response was not served over HTTPS.", 25);
  else if (!hsts) add("Strict-Transport-Security", "fail", "Missing — browsers may connect over plain HTTP first.", 25);
  else {
    const maxAge = Number(/max-age\s*=\s*"?(\d+)/i.exec(hsts)?.[1] ?? NaN);
    if (!Number.isFinite(maxAge) || maxAge <= 0) add("Strict-Transport-Security", "fail", "max-age is missing or zero.", 25, hsts);
    else if (maxAge < 15552000) add("Strict-Transport-Security", "warn", `max-age is ${maxAge}s; use at least 6 months (15552000).`, 25, hsts);
    else add("Strict-Transport-Security", "pass", /includesubdomains/i.test(hsts) ? "Strong policy including subdomains." : "Enabled (consider includeSubDomains).", 25, hsts);
  }

  // CSP
  const csp = get(headers, "content-security-policy");
  const cspRO = get(headers, "content-security-policy-report-only");
  if (!csp) add("Content-Security-Policy", cspRO ? "warn" : "fail", cspRO ? "Only a Report-Only policy is set — nothing is enforced." : "Missing — the main defence against XSS and injection.", 25, cspRO);
  else {
    const script = /(?:^|;)\s*script-src\s+([^;]*)/i.exec(csp)?.[1] ?? /(?:^|;)\s*default-src\s+([^;]*)/i.exec(csp)?.[1];
    if (!script) add("Content-Security-Policy", "warn", "Present but scripts are unrestricted (no script-src/default-src).", 25, csp);
    else if (/'unsafe-inline'/.test(script) && !/'(nonce-|sha\d{3}-|strict-dynamic)/.test(script))
      add("Content-Security-Policy", "warn", "Allows 'unsafe-inline' scripts, weakening XSS protection.", 25, csp);
    else add("Content-Security-Policy", "pass", "Enforced policy present.", 25, csp);
  }

  // X-Content-Type-Options
  const xcto = get(headers, "x-content-type-options");
  add("X-Content-Type-Options", xcto?.toLowerCase().trim() === "nosniff" ? "pass" : "fail", xcto ? (xcto.toLowerCase().trim() === "nosniff" ? "MIME sniffing disabled." : `Unexpected value "${xcto}".`) : "Missing — set to nosniff.", 10, xcto);

  // Framing
  const xfo = get(headers, "x-frame-options");
  const fa = csp && /frame-ancestors/i.test(csp);
  if (fa) add("Clickjacking protection", "pass", "CSP frame-ancestors is set.", 10, /frame-ancestors[^;]*/i.exec(csp!)?.[0]);
  else if (xfo && /^(deny|sameorigin)$/i.test(xfo.trim())) add("Clickjacking protection", "pass", `X-Frame-Options ${xfo.toUpperCase()}.`, 10, xfo);
  else add("Clickjacking protection", "fail", "Neither X-Frame-Options nor CSP frame-ancestors is set.", 10, xfo);

  // Referrer-Policy
  const rp = get(headers, "referrer-policy");
  if (!rp) add("Referrer-Policy", "warn", "Missing — browsers default to strict-origin-when-cross-origin.", 10);
  else if (/unsafe-url|no-referrer-when-downgrade/i.test(rp)) add("Referrer-Policy", "warn", "Policy can leak full URLs to other origins.", 10, rp);
  else add("Referrer-Policy", "pass", "Set.", 10, rp);

  // Permissions-Policy
  const pp = get(headers, "permissions-policy");
  add("Permissions-Policy", pp ? "pass" : "warn", pp ? "Set." : "Missing — restrict powerful features like camera, geolocation.", 10, pp);

  // COOP / CORP (informational bonus)
  const coop = get(headers, "cross-origin-opener-policy");
  add("Cross-Origin-Opener-Policy", coop ? "pass" : "info", coop ? "Set." : "Not set (optional; isolates the browsing context).", 0, coop);
  const corp = get(headers, "cross-origin-resource-policy");
  add("Cross-Origin-Resource-Policy", corp ? "pass" : "info", corp ? "Set." : "Not set (optional).", 0, corp);

  // Disclosure / deprecated
  const server = get(headers, "server");
  if (server && /\d/.test(server)) add("Server", "warn", "Discloses software version.", 0, server);
  const xpb = get(headers, "x-powered-by");
  if (xpb) add("X-Powered-By", "warn", "Discloses the server framework; remove it.", 0, xpb);
  const xxss = get(headers, "x-xss-protection");
  if (xxss && !/^0/.test(xxss.trim())) add("X-XSS-Protection", "info", "Deprecated; modern guidance is to omit it or set 0.", 0, xxss);

  // Cookies (server sends attributes only, never values)
  const cookies = headers["set-cookie"];
  const list = Array.isArray(cookies) ? cookies : cookies ? [cookies] : [];
  for (const ck of list) {
    const name = ck.split(";")[0].split("=")[0].trim();
    const missing = [!/;\s*secure/i.test(ck) && "Secure", !/;\s*httponly/i.test(ck) && "HttpOnly", !/;\s*samesite/i.test(ck) && "SameSite"].filter(Boolean);
    add(`Cookie “${name}”`, missing.length ? "warn" : "pass", missing.length ? `Missing ${missing.join(", ")}.` : "Secure, HttpOnly, SameSite set.", 0);
  }

  const total = c.reduce((s, x) => s + x.weight, 0);
  const got = c.reduce((s, x) => s + (x.status === "pass" ? x.weight : x.status === "warn" ? x.weight / 2 : 0), 0);
  const score = Math.round((got / total) * 100);
  const grade = score >= 95 ? "A+" : score >= 85 ? "A" : score >= 70 ? "B" : score >= 55 ? "C" : score >= 40 ? "D" : "F";
  return { checks: c, score, grade };
};
