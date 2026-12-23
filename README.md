# Atherin — website

Marketing website for **Atherin**, a software development & digital technology company
(websites, web & mobile apps, custom software, e-commerce, automation, domains and hosting).

## Stack

- React 18 + TypeScript, Vite 5
- Tailwind CSS 3 with Atherin's dark-first design tokens (`night` surfaces, `mist` text, `flare` accent, `aura` gradients — `tailwind.config.ts`, `src/index.css`)
- shadcn/ui (Radix) primitives in `src/components/ui`
- React Router 6 (code-split pages), Lucide icons — no animation library: CSS keyframes, `IntersectionObserver` reveals and small hooks for scroll-linked (`use-scroll-progress`) and cursor (`use-ambient-pointer`) effects, all disabled under `prefers-reduced-motion`
- [three.js](https://threejs.org) for the interactive hero centerpiece only — lazy-loaded on capable
  desktops; everyone else sees a pre-rendered still from `public/3d/`

## Getting started

```sh
npm install
npm run dev       # http://localhost:8080
npm run build     # production build in dist/
npm run preview   # serve the build
npm run lint
npm test          # unit tests (Lab libraries, Lab API and Panel API security tests)
npm run lab:server  # Developer Lab API on 127.0.0.1:8787 (dev mode, allows localhost origins)
npm run panel:server  # Panel API on 127.0.0.1:8788 (dev mode)
```

## Editing content

All business content lives in `src/data/` — no layout code needs to change:

| File | Content |
| --- | --- |
| `site.ts` | Company info, contact details, Client Area URL, social links (empty links are hidden), nav |
| `services.ts` | The six service groups and the 13 services |
| `plans.ts` | Hosting plans and prices |
| `faqs.ts` | General and hosting FAQs |
| `process.ts` | Delivery process and "why Atherin" points |
| `tech.ts` | Technology stack (logos: `tech-logos.ts`, Simple Icons, CC0) |
| `projects.ts` | Portfolio — add genuine projects; sections appear automatically |
| `testimonials.ts` | Client quotes — add genuine ones; the section appears automatically |
| `team.ts` | Team page members (name, role, bio, expertise, socials). Add photos to `public/team/` and set each member's `image`; without one, an initials monogram is shown |

## 3D visuals

The scene kit lives in `src/three/scene.ts` (materials, hero, service objects). The live hero runtime is
`src/three/hero-runtime.ts`. The stills in `public/3d/*.webp` are rendered from the same kit:

```sh
node scripts/render-3d/render.mjs   # writes PNGs to scripts/render-3d/out/
```

Convert the PNGs to WebP (e.g. `cwebp -q 82`) and copy them into `public/3d/` after you change the scene.

## Contact form

Set `VITE_CONTACT_ENDPOINT` (see `.env.example`) to post inquiries to a form service or API.
Without it, the form hands the message to the visitor's email app or WhatsApp — it never shows a
fake "sent" message.

## Developer Lab

`/tools` is **Atherin Developer Lab** — 28 working utilities across six categories (developer, auth,
website, cybersecurity, network, design). Code lives in `src/lab/` (registry, tool components,
pure libraries with tests) and `server/lab/` (a zero-dependency Node API for the domain and network
tools).

- Most tools run entirely in the browser; their input never leaves the page and is never stored.
  Favorites and recently used tools (slugs only) are kept in `localStorage`.
- Domain tools (headers, SSL, DNS, SPF/DKIM/DMARC, robots, sitemap, redirects, meta preview, WHOIS,
  public IP) call the Lab API, which has SSRF protection, private/reserved IP blocking, DNS pinning,
  per-hop redirect validation, timeouts, size limits and rate limiting.
- Production: run `npm run lab:start` (Node 22+) behind your web server and proxy `/api/lab` to it,
  or set `VITE_LAB_API_BASE`. Without the API the browser tools still work and the domain tools say
  the API is unavailable.

Full details: [`docs/ATHERIN_DEVELOPER_LAB.md`](docs/ATHERIN_DEVELOPER_LAB.md) ·
[`docs/ATHERIN_PRELAUNCH_REPORT.md`](docs/ATHERIN_PRELAUNCH_REPORT.md).

## Panel (quotations & invoices)

`/panel` is a login-protected management system: clients, quotations, invoices, payments, a
dashboard, printable A4 documents (Save as PDF), CSV export, admin settings, staff accounts and an
activity log. Code lives in `src/panel/`, `server/panel/` (zero-dependency Node API on the built-in
SQLite) and `shared/panel-calc.mjs`.

```sh
npm run panel:admin -- --email you@example.com --name "Your Name"   # create the first administrator
npm run panel:server                                              # then npm run dev → /panel
```

In production run `npm run panel:start` (Node 22.5+) and proxy `/api/panel/` to it over HTTPS.
Full details: [`docs/ATHERIN_PANEL.md`](docs/ATHERIN_PANEL.md).

## Routes

`/`, `/services`, `/portfolio`, `/pricing`, `/about`, `/team`, `/contact`, `/privacy`, `/terms`, `/tools`, `/tools/<tool>`, `/panel/*` (login-protected, not indexed) and a branded 404.
The host must serve `index.html` for unknown paths (SPA fallback).

Docs: [`docs/ATHERIN_UI_AUDIT.md`](docs/ATHERIN_UI_AUDIT.md) ·
[`docs/ATHERIN_UI_IMPLEMENTATION_REPORT.md`](docs/ATHERIN_UI_IMPLEMENTATION_REPORT.md) ·
[`docs/ATHERIN_DEVELOPER_LAB.md`](docs/ATHERIN_DEVELOPER_LAB.md) ·
[`docs/ATHERIN_PRELAUNCH_REPORT.md`](docs/ATHERIN_PRELAUNCH_REPORT.md) ·
[`docs/ATHERIN_PANEL.md`](docs/ATHERIN_PANEL.md)
