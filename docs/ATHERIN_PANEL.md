# Atherin Panel

`/panel` is Atherin's login-protected management system. Staff sign in to manage clients, create
quotations and invoices, record payments and print client-ready documents. It has its own app shell
(outside the public site layout), is excluded from search engines (`noindex` + `robots.txt`), and is
backed by a small Node API with a SQLite database.

## What it does

| Area | Features |
| --- | --- |
| Sign-in | Email + password, session cookie, sign-out, change password, redirect back to the page you were on |
| Dashboard | Outstanding and overdue amounts, collected this month / year, quotations awaiting a reply and win rate, 12-month invoiced vs collected chart, overdue list, recent payments, recently updated documents |
| Clients | Add, edit, search, archive / restore, delete (only when they have no documents), per-client totals and document history, start a quotation or invoice from the client |
| Quotations | Create, edit, line items (reorder, quantities to 3 decimals), percent or fixed discount, VAT / tax, live totals with amount in words, terms; statuses Draft → Sent → Accepted / Declined (Expired is shown automatically after the valid-until date); one-click **Convert to invoice**; duplicate; delete drafts |
| Invoices | Same editor; Draft → Sent → Partly paid / Paid / Overdue (derived from payments and due date); Void; record and remove payments (bKash, Nagad, Rocket, bank transfer, cash, cheque, card, other) with reference / TrxID; editing locks once a payment exists |
| Documents | A4 printable sheet with the Atherin letterhead, client block, items, totals, amount in words, payments received, balance due, how-to-pay details, notes, terms and (quotations) signature lines; **Print / PDF** uses the browser's "Save as PDF", and the suggested file name is the document number |
| Sharing | Email the client (opens your mail app with a prepared message), WhatsApp message (wa.me link, Bangladeshi numbers normalised), copy a summary |
| Lists | Search, status filters with counts, sorting, pagination, totals, **CSV export** (Excel-friendly, formula-injection safe) |
| Settings (admin) | Company details, payment details printed on documents, number prefixes, default validity / due days, default VAT, default quotation terms and invoice note |
| Users (admin) | Add staff or administrators, reset passwords, deactivate / reactivate (signs them out at once); at least one active administrator is always kept |
| Activity log (admin) | Who did what and when: sign-ins, document changes, status changes, conversions, payments, settings and user changes |

Numbers are generated per type and year: `ATH-Q-2027-001`, `ATH-INV-2027-001` (prefixes are
configurable). Amounts are stored as integer paisa and formatted the Bangladeshi way
(`Tk 1,23,456.50`, "Taka One Lakh …"). Dates follow Bangladesh time.

## Roles

| | Staff | Administrator |
| --- | --- | --- |
| Clients, quotations, invoices, payments, dashboard, CSV | ✓ | ✓ |
| Settings, users, activity log | — | ✓ |

## Security

- Passwords are hashed with **scrypt** (per-user salt); minimum 10 characters mixing letters with numbers or symbols. Unknown accounts take the same time to reject as wrong passwords, and both get the same message.
- Sessions use a random 256-bit token in an **HttpOnly, SameSite=Strict, Secure** cookie scoped to `/api/panel`. Only a SHA-256 hash of the token is stored. Sessions end after 2 hours idle or 7 days at most (configurable), on sign-out, on password change (other sessions) and on deactivation.
- **Brute force:** an account locks for 15 minutes after 5 wrong passwords; an IP is limited to 10 failed sign-ins per 15 minutes.
- **CSRF:** every state-changing request must carry the `X-Atherin-Panel: 1` header (which a cross-site form can't send without a CORS preflight the API never grants) and an allowed `Origin`.
- All input is validated and normalised on the server (lengths, dates, amounts, enums, control characters). Totals are always recomputed on the server; client-sent totals are ignored.
- Role checks are enforced by the API, not only hidden in the UI.
- Responses carry `no-store`, `nosniff`, a `default-src 'none'` CSP and `frame-ancestors 'none'`.
- Logs record only method, path (IDs masked), status and duration: no bodies, passwords, tokens or client data.
- The database file is created owner-read/write only (`0600`) and is git-ignored.
- There is no default account or password: the first administrator is created from the server shell.

## Running it

Requirements: **Node 22.5+** (uses the built-in `node:sqlite`; no extra packages).

**Development**

```sh
npm run panel:admin -- --email you@example.com --name "Your Name"   # first admin; asks for a password
npm run panel:server                                              # API on 127.0.0.1:8788 (dev: http cookie, localhost origins)
npm run dev                                                       # site on :8080 — Vite proxies /api/panel → 8788
```

Then open `http://localhost:8080/panel`.

**Production.** Build and serve the site as before. Run the API as its own process (systemd, pm2…)
as an unprivileged user, and route `/api/panel/` to it from the same domain so the cookie stays
first-party:

```sh
PANEL_DB_PATH=/var/lib/atherin/panel.db npm run panel:admin -- --email you@example.com --name "Your Name"
PANEL_DB_PATH=/var/lib/atherin/panel.db PANEL_TRUST_PROXY=1 npm run panel:start
```

```nginx
location /api/panel/ {
  proxy_pass http://127.0.0.1:8788;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $remote_addr;   # with PANEL_TRUST_PROXY=1
  client_max_body_size 512k;
}
```

The site must be served over **HTTPS** in production (the session cookie is `Secure`).

| Variable | Default | Purpose |
| --- | --- | --- |
| `PANEL_HOST` / `PANEL_PORT` | `127.0.0.1` / `8788` | Bind address |
| `PANEL_DB_PATH` | `./data/panel.db` | SQLite database file — keep it outside the web root |
| `PANEL_ALLOWED_ORIGINS` | `https://atherin.cc,https://www.atherin.cc` | Origins allowed to make changes (same-origin is always allowed) |
| `PANEL_TRUST_PROXY` | off | Use `X-Forwarded-For` for login throttling; enable only behind your own proxy |
| `PANEL_SESSION_IDLE_MINUTES` | `120` | Sign out after this much inactivity |
| `PANEL_SESSION_MAX_HOURS` | `168` | Absolute session lifetime |
| `PANEL_INSECURE_COOKIE` | off | `1` drops the `Secure` flag — only for local http testing |
| `PANEL_ADMIN_PASSWORD` | — | Lets `panel:admin` run non-interactively (never commit it) |

**Forgotten password.** An administrator can set a new one under Users. If no administrator can sign
in: `npm run panel:admin -- --email you@example.com --reset` on the server.

**Backups.** The whole system is one file. Back it up with SQLite's online backup, e.g. daily:
`sqlite3 /var/lib/atherin/panel.db ".backup '/backups/panel-$(date +%F).db'"`. Store backups privately;
they contain client data.

## Code map

| Path | What |
| --- | --- |
| `shared/panel-calc.mjs` | Money maths, Taka formatting, amount in words, derived statuses — used by both API and UI |
| `server/panel/server.mjs` | HTTP server, routing, cookies, CSRF, login throttling |
| `server/panel/auth.mjs` | scrypt hashing, sessions, lockout |
| `server/panel/handlers.mjs` | Validation and every endpoint |
| `server/panel/db.mjs` | Schema and migrations |
| `server/panel/cli.mjs` | Create an admin / reset a password from the shell |
| `server/panel/panel.test.mjs` | API and security tests (`npm test`) |
| `src/panel/` | The React app: `PanelApp.tsx` routes, `pages/`, `components/DocumentSheet.tsx` (the printable document) |

## Verification

- `npm test`: 98 tests, 27 of them for the panel: maths and formatting, password hashing, sign-in required, generic errors, CSRF rejection, hashed session storage, validation, numbering, conversion, payments and derived statuses, roles, last-admin protection, settings, lockout, per-IP throttling, password change signing out other sessions, CSV formula neutralising, and that logs contain no passwords, tokens or client data.
- An end-to-end browser run covers: sign-in (with a wrong password first), adding a client from the editor, a three-line quotation with a 10% discount (Tk 91,500 subtotal → Tk 82,350), mark sent → accepted → convert, mark the invoice sent, a Tk 40,000 bKash payment (status Partly paid, balance Tk 42,350), A4 PDF output, dashboard, status filter, CSV download, client page, settings, adding a staff user, the activity log, and that staff can't reach admin pages.
- axe (WCAG 2.1 AA) reports 0 violations on every panel page. At 390 px wide no page scrolls sideways.

## Limitations

- PDFs are made with the browser's "Save as PDF"; the panel does not email documents itself (the Email button opens your mail app; attach the PDF there).
- Amounts are in Bangladeshi Taka only.
- One company profile per installation.
- Recurring invoices, online payment links and client log-ins are not included.
