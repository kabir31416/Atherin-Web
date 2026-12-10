/** Client-side pre-validation (the server re-validates everything). */

export const normalizeDomain = (input: string): { ok: true; value: string } | { ok: false; error: string } => {
  let s = input.trim().toLowerCase();
  if (!s) return { ok: false, error: "Enter a domain name." };
  if (/^[a-z][a-z0-9+.-]*:\/\//.test(s)) {
    try {
      s = new URL(s).hostname;
    } catch {
      return { ok: false, error: "That doesn't look like a valid domain or URL." };
    }
  }
  s = s.replace(/\/.*$/, "").replace(/\.$/, "");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(s) || s.includes(":")) return { ok: false, error: "Enter a domain name, not an IP address." };
  if (s.length > 253 || !/^([a-z0-9_¡-￿]([a-z0-9_¡-￿-]{0,61}[a-z0-9_¡-￿])?\.)+[a-z¡-￿][a-z0-9¡-￿-]{1,62}$/i.test(s))
    return { ok: false, error: "Enter a valid domain, e.g. example.com." };
  return { ok: true, value: s };
};

export const normalizeHttpUrl = (input: string): { ok: true; value: string } | { ok: false; error: string } => {
  let s = input.trim();
  if (!s) return { ok: false, error: "Enter a URL." };
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = `https://${s}`;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return { ok: false, error: "That isn't a valid URL." };
  }
  if (!/^https?:$/.test(u.protocol)) return { ok: false, error: "Only http:// and https:// URLs are supported." };
  if (u.username || u.password) return { ok: false, error: "Remove credentials from the URL." };
  if (u.port && u.port !== "80" && u.port !== "443") return { ok: false, error: "Only default ports (80/443) can be checked." };
  const d = normalizeDomain(u.hostname);
  if (d.ok === false) return d;
  return { ok: true, value: u.href };
};
