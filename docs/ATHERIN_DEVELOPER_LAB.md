# Atherin Developer Lab

> **Your Digital Workspace.** A collection of powerful utilities designed to simplify development
> workflows, troubleshoot technical issues, and improve digital security.

The Developer Lab is a module of the Atherin website at **`/tools`**. It has 28 working tools in
six categories. Each tool has its own route (`/tools/<slug>`), and each page states where your input
is processed.

- [Tool inventory](#tool-inventory)
- [Architecture](#architecture)
- [Processing methods & privacy](#processing-methods--privacy)
- [Lab API (server-side checks)](#lab-api-server-side-checks)
- [Security controls](#security-controls)
- [Dependencies](#dependencies)
- [Testing](#testing)
- [Running & deploying](#running--deploying)
- [Implementation status & known limitations](#implementation-status--known-limitations)

---

## Tool inventory

Processing types:
- **Browser**: input never leaves the device.
- **Server**: the Lab API does the network work.
- **Hybrid**: pasted content is analysed locally; fetching a URL uses the Lab API.

| Category | Tool | Route | Processing | Implementation notes |
| --- | --- | --- | --- | --- |
| Developer Essentials | JSON Formatter & Validator | `/tools/json-formatter` | Browser | Indent 2/4/tab, minify, recursive key sort, stats. A strict scanner gives the error line and column (V8 messages no longer include a position). |
| | Regex Tester | `/tools/regex-tester` | Browser | ECMAScript flags, live highlighting, numbered and named groups, replace preview. Runs in a **Web Worker** that is killed after 1.5 s, so catastrophic backtracking can't freeze the tab. |
| | Base64 Encoder/Decoder | `/tools/base64` | Browser | UTF-8 safe. Standard and URL-safe alphabets, padding-tolerant decoding, `data:` URIs, local file encoding (≤25 MB), hex dump and raw download for binary data. |
| | URL Encoder/Decoder | `/tools/url-encoder` | Browser | `encodeURIComponent` / `encodeURI`, form decoding (`+` as space), URL parser with query-parameter table. |
| | HTML Entity Encoder | `/tools/html-entities` | Browser | Three encoding styles. Decoding covers the full HTML5 entity table through an **inert `DOMParser` document**, so nothing renders or executes. |
| | Code Diff Checker | `/tools/diff-checker` | Browser | `jsdiff` line diff with word-level highlights, unified and side-by-side views, ignore whitespace/case, `.patch` download. Capped at 3 s. |
| | UUID Generator | `/tools/uuid-generator` | Browser | v4 (CSPRNG) and v7 (RFC 9562, monotonic within a millisecond). Bulk generation (≤500) with format options. The inspector reads version, variant and the embedded v1/v7 time. |
| | Unix Timestamp Converter | `/tools/timestamp-converter` | Browser | Detects s/ms/µs/ns automatically. Shows ISO, RFC 2822, local and chosen zone, relative time, ISO week and a live clock. |
| API & Authentication | JWT Decoder | `/tools/jwt-decoder` | Browser | Decodes header, payload and registered claims (exp/nbf/iat checked) and flags `alg: none`. **WebCrypto** verification for HS/RS/PS/ES 256/384/512 (SPKI PEM keys). |
| | Hash Generator | `/tools/hash-generator` | Browser | MD5, SHA-1, SHA-2, SHA3-256/512, optional HMAC. Hex, HEX or Base64 output. Checksum comparison. Files are hashed locally in 4 MB chunks (≤2 GB). |
| | Secure Password Generator | `/tools/password-generator` | Browser | `crypto.getRandomValues` with rejection sampling (no modulo bias). Character sets, exclude look-alikes, one-of-each guarantee, entropy meter. |
| | Password Strength Analyzer | `/tools/password-strength` | Browser | `zxcvbn-ts` (lazy-loaded): score, crack-time scenarios, detected patterns, feedback. **No breach lookups.** Nothing derived from the password leaves the page. |
| Website & SEO | Meta Tag Preview | `/tools/meta-tags` | Hybrid | Search snippet and social-card previews, plus checks on title/description length, canonical, robots, viewport, OG/Twitter tags and JSON-LD. The server returns only the page `<head>`. |
| | Robots.txt Checker | `/tools/robots-txt` | Hybrid | RFC 9309 parser, longest-match rules (Allow wins ties), `*`/`$` wildcards, per-agent tester, issue list. |
| | Sitemap Checker | `/tools/sitemap-checker` | Hybrid | `urlset`, `sitemapindex` and text sitemaps; gzip on fetch. Checks absolute URLs, W3C dates, changefreq/priority, duplicates, host mismatch and the 50,000-URL / 50 MB limits. Exports URLs. |
| | Redirect Checker | `/tools/redirect-checker` | Server | Hop-by-hop chain (≤10) with status, timing and IP. Flags loops, HTTPS→HTTP downgrades, temporary redirects and long chains. |
| Cybersecurity | Security Headers Checker | `/tools/security-headers` | Server | Grades HSTS, CSP, X-Content-Type-Options, framing, Referrer-Policy and Permissions-Policy (plus COOP/CORP, disclosure headers and cookie flags) from A+ to F. Shows raw headers with cookie values redacted. |
| | SSL Certificate Checker | `/tools/ssl-checker` | Server | TLS handshake with SNI. Reports trust, hostname match, expiry, protocol, cipher, ALPN, key, SANs and the chain. Supported ports: 443/465/636/853/993/995/8443. |
| | DNS Lookup | `/tools/dns-lookup` | Server | A (TTL), AAAA, CNAME, MX, TXT, NS, SOA and CAA through public resolvers. |
| | SPF/DKIM/DMARC Checker | `/tools/email-auth` | Server | Expands the SPF include tree and counts lookups against the 10-lookup limit. Parses DMARC policy, and DKIM keys with RSA key size. Probes common selectors or uses yours. Lists MX records. |
| | CSP Generator | `/tools/csp-generator` | Browser | Directive builder with keyword toggles and source validation. Live audit (unsafe-inline, wildcards, missing object-src, base-uri, frame-ancestors…). Output as header, `<meta>`, nginx or Apache. Can import an existing policy. |
| Domain & Network | Public IP Checker | `/tools/my-ip` | Server | Shows the address your request reached the Lab API from. Nothing is logged. |
| | WHOIS Lookup | `/tools/whois` | Server | **RDAP** using the IANA bootstrap (cached for 24 h). Registrar, dates, name servers, DNSSEC and EPP status. Subdomains fall back to the registered domain. No contact data is shown. |
| | Subnet Calculator | `/tools/subnet-calculator` | Browser | IPv4 and IPv6 (BigInt). Accepts a prefix or a dotted mask. Shows network, broadcast, usable range, wildcard, class and scope, and can split into subnets. Handles the RFC 3021 /31 case. |
| Frontend & Design | Color Converter | `/tools/color-converter` | Browser | HEX/RGB/HSL/HWB/OKLCH/CMYK and named colours with alpha. WCAG 2.x contrast (AA/AAA, non-text) with alpha compositing. |
| | CSS Gradient Generator | `/tools/gradient-generator` | Browser | Linear, radial and conic gradients, repeating option, 2–8 stops, presets in the Atherin palette. |
| | Box Shadow Generator | `/tools/box-shadow` | Browser | Up to 6 layers, inset, opacity, and a dark/light preview surface. |
| | QR Code Generator | `/tools/qr-code` | Browser | `qrcode` library. URL, text and Wi-Fi payloads (escaped correctly). ECC level, colours, quiet zone, SVG and PNG download, contrast warning. |

## Architecture

```
src/lab/
  registry.ts              # single source of truth: slug, name, category, summary, description,
                           # processing, what is transmitted, keywords, lazy loader
  api.ts                   # Lab API client (POST JSON, timeouts, honest error kinds)
  lab.css                  # workspace primitives, only in the lazy /tools CSS chunk
  lib/                     # framework-free logic, unit-tested
    json · encoding · uuid · timestamp · regex · jwt · hash · password · strength
    subnet · color · css-builders · csp · robots · meta · sitemap · headers · email-auth · validate
  hooks/
    use-local-list.ts      # localStorage list store (useSyncExternalStore, cross-tab)
    use-lab-prefs.ts       # favourites + recent tools (slugs and timestamps only)
    use-lab-check.ts       # server-check runner (loading/error/abort)
  components/
    ToolsLayout · ToolsSidebar · ToolsSearch · ToolsCategoryFilter · ToolCard
    ToolWorkspace · ToolInput · ToolOutput (+ CodeOutput) · CopyButton · DownloadButton
    ToolHistory · FavoriteTools · PrivacyBadge/PrivacyPanel · TargetForm · LabError
    ToolErrorBoundary · controls (Field, TextField, Segmented, Toggle, SelectBox, Range,
    RunButton, Notice, StatusChip, Stat, KeyValue, ToolGuide, AuthorizationCheck)
  tools/                   # one lazily-loaded component per tool (28)
  workers/regex.worker.ts  # isolated regex evaluation
src/pages/Tools.tsx        # /tools directory: hero, search ("/" to focus), category filter
                           # (?category=), favourites, recently used, grouped grid
src/pages/ToolPage.tsx     # /tools/:slug: sidebar + workspace; unknown slug shows a 404 state
server/lab/                # Lab API (Node ≥ 18, zero dependencies)
```

**Routing.** `App.tsx` nests `/tools` (index) and `/tools/:slug` under a lazy `ToolsLayout` inside the
existing `SiteLayout`, so the header, footer, skip link and scroll restoration are shared. Existing
routes are unchanged. "Dev Lab" is added to `navLinks`, so it appears in the header and footer, and
the 29 Lab URLs are listed in `public/sitemap.xml`.

**Code splitting.** The main bundle did not change in size (~305 KB). The registry, directory and
workspace load only on `/tools`, and each tool is its own chunk. zxcvbn dictionaries (~1.6 MB raw)
load only on the Password Strength page.

**Workspace contract.** Every tool page has:
- breadcrumb, title and description
- a full privacy panel saying what is transmitted
- favourite and **Reset tool** buttons (Reset remounts the tool, clearing all state)
- an input area with line numbers
- options and a Run/Format/Generate action (or live update where that is clearer)
- an output panel with consistent loading, error and empty states, plus Copy and Download where applicable
- validation messages
- a "How to use" section with an example and, where it makes sense, **Load example**

**Design.** The Lab uses the dark token system shared with the rest of the site:
- surfaces: `night` charcoal and ash
- text: `mist` silver and off-white
- accents: restrained `flare` deep orange, with aura gradients only on hero text

The backdrop is a dotted technical grid. Panels look like code editors, with mono labels, a line
gutter and status chips. Micro-interactions are hover lift and accent hairlines, and the site's
global reduced-motion rules apply.

## Processing methods & privacy

- **Browser tools make no network request that contains user input.** The Playwright suite checks
  this: it types a sentinel string into each browser tool, records every request, and asserts that
  the sentinel never appears in any URL or body and that `/api/lab` is never called.
- **Nothing sensitive is stored.**
  - `localStorage` holds two keys: `atherin-lab:favorites` (tool slugs) and `atherin-lab:recent`
    (`{slug, at}` pairs).
  - Tool inputs and outputs live only in React state and are gone on reload or **Reset**.
  - Tests confirm that no JWTs, passwords or sentinel input reach storage.
- **Sensitive inputs** (JWT, secrets, passwords, HMAC keys, Wi-Fi passwords) are marked
  `autocomplete=off` and password-manager-ignore. They are never put in URLs, and copying to the
  clipboard happens only when you click Copy.
- **Server and hybrid tools** say exactly what is sent (see the table above and each tool's privacy
  panel).
  - The Lab API receives only the hostname or URL (plus record types, DKIM selectors or port where
    relevant).
  - Logs contain only `{timestamp, endpoint, status, ms}`: no inputs, results or client IPs. A test
    asserts this.
- **Authorisation.** Tools that contact the target host (SSL, Security Headers, Redirects, and
  robots/sitemap/page fetches) require you to tick *"I own this domain or am authorised to test it"*
  before the request is sent. DNS, email-auth and RDAP only read public registry and DNS data.

## Lab API (server-side checks)

`server/lab/` is a small Node HTTP service with no npm dependencies. All endpoints are
`POST /api/lab/<name>` with a JSON body of at most 4 KB.

| Endpoint | Body | Returns |
| --- | --- | --- |
| `dns` | `{ name, types? }` | records by type; the `nxdomain` flag |
| `email-auth` | `{ domain, selectors? (≤5) }` | SPF include tree and lookup count, DMARC, DKIM, MX |
| `ssl` | `{ host, port? }` | trust, hostname match, expiry, protocol, cipher, ALPN, chain |
| `headers` | `{ url }` | redirect chain and final headers (cookie **values redacted**; body never read) |
| `redirects` | `{ url }` | hop-by-hop chain (≤10) |
| `robots` | `{ url }` | `/robots.txt` at the origin (≤512 KB; body only on 2xx) |
| `sitemap` | `{ url }` | sitemap text (≤5 MB; gzip ≤20 MB decompressed; HTML refused) |
| `page` | `{ url }` | **only the `<head>`** of an HTML page (≤1.5 MB read) |
| `whois` | `{ domain }` | RDAP summary (no contact data) |
| `ip` | `{}` | the requesting address |
| `GET health` | — | endpoint list |

The front end calls `import.meta.env.VITE_LAB_API_BASE || "/api/lab"`. If the API isn't reachable,
for example a static host that returns `index.html`, tools show **"Server checks unavailable"**
rather than fake results. Browser and hybrid paste modes keep working.

## Security controls

Implemented in `server/lab/guard.mjs`, `net.mjs`, `ratelimit.mjs` and `server.mjs`, and covered by
`server/lab/lab.test.mjs`.

| Control | Implementation |
| --- | --- |
| **Input validation** | Hostnames: normalised to punycode, LDH labels, ≤253 chars, real TLD, no IP literals (including decimal/hex forms rejected by URL parsing). Blocks `localhost`, `.local`, `.internal`, `.lan`, `.home.arpa`, `.onion`, `.test`, `.example`, `.invalid` and metadata names. URLs: `http`/`https` only, no embedded credentials, default ports only. TLS ports come from an allow-list. DKIM selectors are pattern-checked. JSON body must be an object ≤4 KB with `Content-Type: application/json`. |
| **SSRF: private and reserved IP blocking** | Every A/AAAA answer must be public unicast. If **any** answer is private, the request is refused. IPv4 blocks: 0/8, 10/8, 100.64/10, 127/8, 169.254/16, 172.16/12, 192.0.0/24, 192.0.2/24, 192.31.196/24, 192.52.193/24, 192.88.99/24, 192.168/16, 192.175.48/24, 198.18/15, 198.51.100/24, 203.0.113/24, 224/4, 240/4. IPv6 blocks: `::`, `::1`, IPv4-mapped (judged by the embedded v4), `::/96`, NAT64 `64:ff9b::/96` and `64:ff9b:1::/48`, `100::/64`, `2001::/23`, `2001:db8::/32`, `2002::/16`, `3fff::/20`, `5f00::/16`, `fc00::/7`, `fe80::/10`, `fec0::/10`, `ff00::/8`. |
| **DNS resolution validation & pinning** | Names are resolved by the Lab's own resolver (public resolvers from `LAB_DNS_SERVERS`). The validated IP is then **pinned** with a custom `lookup` (TLS uses the IP plus SNI), so no second, unvalidated lookup can happen. This defeats DNS rebinding. |
| **Redirect destination validation** | Redirects are followed manually and each `Location` is re-validated (scheme, credentials, port, hostname, resolution). Limits: max 6 hops (10 for the redirect tracer). Loops are detected. |
| **Timeouts** | 8 s per hop, 15 s per check, 8 s for TLS handshakes, 3 s × 2 tries for DNS. Server limits: `requestTimeout` 30 s, `headersTimeout` 10 s. |
| **Response size limits** | Streamed caps on the **decompressed** size (protects against gzip/brotli bombs): 512 KB to 5 MB depending on the endpoint. Oversized `Content-Length` is rejected up front. Gunzip is capped at 20 MB. |
| **Rate limiting** | Per client: 30 requests per minute (sliding window) and 3 concurrent. Global: 32 concurrent. Returns `429` with `Retry-After`. The client is identified by its socket address, or by `X-Forwarded-For` only when `LAB_TRUST_PROXY=1`. |
| **No arbitrary request execution** | Fixed methods (GET, or a TLS handshake). No user-controlled headers, bodies, methods or ports. Fixed User-Agent. No cookies or auth sent. Robots requests use a fixed path. `page` returns only `<head>`; `headers` never reads bodies; `Set-Cookie` values are redacted. |
| **Response hardening** | `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `CSP: default-src 'none'`, `Referrer-Policy: no-referrer`, CORP. CORS only for `LAB_ALLOWED_ORIGINS` (plus localhost with `--dev`). Disallowed origins get `403`. |
| **Resolver health canary** | If a lookup says NXDOMAIN, the API also checks `iana.org` NS (cached for 60 s). If that fails too, it answers `503 "DNS unavailable"` instead of falsely reporting that the domain doesn't exist. |
| **Test-only hooks** | `allowPrivate` / `testPort` exist only for direct calls from the test suite. The HTTP layer never passes request fields into the handler context; a test sends `{"allowPrivate": true}` over HTTP and checks it is still refused. |

**Browser-side controls.**
- Regex runs in a killable worker.
- Entity decoding and HTML/XML parsing use inert `DOMParser` documents.
- Preview images load only from absolute http(s) URLs with `referrerPolicy="no-referrer"`.
- Text inputs have length caps.
- Errors are caught by a per-tool error boundary.

## Dependencies

All added libraries are established and maintained, and every one is lazy-loaded with its tool.

| Package | Why | Loaded by |
| --- | --- | --- |
| `@noble/hashes` | Audited pure-JS hashes (MD5/SHA-1 for checksums, SHA-2, SHA-3, HMAC); WebCrypto lacks MD5/SHA-3 and streaming | Hash Generator |
| `diff` (jsdiff) | Standard line/word diff + unified patches | Diff Checker |
| `qrcode` | Widely used QR encoder (SVG/PNG) | QR Code Generator |
| `@zxcvbn-ts/core`, `language-common`, `language-en` | Maintained TypeScript port of Dropbox's zxcvbn | Password Strength |
| `vitest` (dev) | Unit tests, using the existing Vite toolchain (v2 to stay compatible with Vite 5) | — |
| `@types/qrcode` (dev) | Types | — |

JWT verification, UUIDs, randomness and TLS/DNS/HTTP use the platform's WebCrypto and Node core
modules. The server has **zero npm dependencies**.

`npm audit --omit=dev` still reports issues that need major upgrades outside this module's scope:
- `react-router` 6.x advisories: open redirect via `<Link>`/`navigate` with untrusted paths, and a
  matchPath ReDoS. The Lab never navigates to user-supplied paths.
- `zod` 3.x memory exhaustion, via shadcn form tooling; not used by the Lab.
- `glob`/`minimatch` in the Tailwind build chain; build-time only.

Upgrading to React Router 7 / Zod 4 is recommended as a separate change. A non-breaking
`npm audit fix` was applied.

## Testing

```sh
npm test            # vitest: 71 unit + integration tests (src/lab/lib + server/lab)
npm run build
npm run lint
```

- **Unit tests** (`src/lab/lib/__tests__`):
  - JSON scanner and formatting; Base64/URL/entities
  - UUID v4/v7 monotonicity and inspection; timestamp units and ISO weeks; regex groups and limits
  - JWT decode plus HS/RS/PS/ES verification against Node-signed tokens; hash vectors and chunked hashing
  - password options and distribution; subnet (v4/v6, /31, splitting); colour conversions and WCAG contrast
  - CSS builders, CSP build/parse/audit, robots RFC 9309 matching, header grading
  - SPF/DMARC/DKIM (including RSA key-size extraction from real keys); client validation
- **Server tests** (`server/lab/lab.test.mjs`) use local fixture HTTP/TLS servers and an injected resolver:
  - hostname/URL validation and IPv4/IPv6 private-range blocking
  - mixed public/private DNS answers refused
  - redirect re-validation (private IP, non-default port, `file:`), loops, size caps including a 50 MB gzip bomb, timeouts
  - cookie redaction, `<head>`-only page responses, gzip sitemaps, SPF tree and lookup counting
  - TLS inspection of a self-signed certificate (skipped if `openssl` is missing)
  - HTTP-layer method, content-type, body-size, JSON, CORS, rate-limit and SSRF checks, and a check that logs contain no inputs
- **End-to-end** (Playwright against the production build plus a local Lab API): 65 checks
  - every browser tool exercised with real input
  - the no-input-leak assertion
  - storage contents, directory search and filter, favourites and history
  - unknown-slug 404, client-side refusal of IPs and localhost
  - the authorisation gate, and the honest "unavailable" state
- Layout QA at 1440, 820 and 375 px (no horizontal overflow) and an axe accessibility scan of the Lab pages.

## Running & deploying

**Development**

```sh
npm run dev           # site on :8080 — Vite proxies /api/lab → 127.0.0.1:8787
npm run lab:server    # Lab API on 127.0.0.1:8787 (--dev also allows localhost origins)
```

**Production.** The site stays a static SPA. Run the Lab API as a separate Node process behind your
reverse proxy and route `/api/lab/` to it:

```nginx
location /api/lab/ {
  proxy_pass http://127.0.0.1:8787;
  proxy_set_header X-Forwarded-For $remote_addr;   # with LAB_TRUST_PROXY=1
  client_max_body_size 8k;
}
```

Alternatively, host it on another origin and build the site with
`VITE_LAB_API_BASE=https://lab-api.example.com/api/lab`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `LAB_HOST` / `LAB_PORT` | `127.0.0.1` / `8787` | Bind address |
| `LAB_ALLOWED_ORIGINS` | `https://atherin.cc,https://www.atherin.cc` | CORS allow-list (browsers send `Origin` on POST even same-origin) |
| `LAB_TRUST_PROXY` | off | Use `X-Forwarded-For` for rate limiting; enable only behind your own proxy |
| `LAB_DNS_SERVERS` | `1.1.1.1,8.8.8.8` | Resolvers for lookups and SSRF validation |
| `LAB_RATE_LIMIT` | `30` | Requests per minute per client |
| `LAB_MAX_CONCURRENT` / `LAB_MAX_CONCURRENT_GLOBAL` | `3` / `32` | Concurrency caps |
| `LAB_USER_AGENT` | `AtherinDevLab/1.0 (+https://atherin.cc/tools)` | Outbound User-Agent |

Run it as an unprivileged user. For defence in depth, add an egress firewall that blocks RFC 1918
and link-local ranges (including cloud metadata at `169.254.169.254`) at the network level too.

## Implementation status & known limitations

| Item | Status |
| --- | --- |
| Architecture, registry, routes, directory, workspace components | ✅ Done |
| All 28 tools | ✅ Implemented and exercised end-to-end in the browser |
| Lab API with SSRF/rate-limit/validation controls | ✅ Done, covered by fixture-based tests |
| Live internet checks (DNS, TLS, headers, RDAP against real domains) | ⚠️ **Not verified in the build environment.** Its sandbox has no outbound DNS, so the API was tested against local fixture servers and injected resolvers. The UI showed the honest *"DNS resolution is unavailable"* state there. Verify against real domains after deploying. |
| Lab API deployment | ⏳ Needs hosting (see above). Until it is deployed, server tools show *"Server checks unavailable"* and browser/paste tools work. |

**Other limitations, by design**
- WHOIS uses RDAP only; some ccTLDs don't publish RDAP and get an explanatory message.
- DKIM selectors can't be enumerated, so the tool probes nine common ones or uses yours.
- Password strength does not check breach databases, so that no derivative of the password leaves the browser.
- The Sitemap Checker validates one file at a time; children of a sitemap index are listed for separate checks.
- Social-card previews approximate platform rendering.
