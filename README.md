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

## Routes

`/`, `/services`, `/portfolio`, `/pricing`, `/about`, `/contact` and a branded 404.
The host must serve `index.html` for unknown paths (SPA fallback).

Docs: [`docs/ATHERIN_UI_AUDIT.md`](docs/ATHERIN_UI_AUDIT.md) ·
[`docs/ATHERIN_UI_IMPLEMENTATION_REPORT.md`](docs/ATHERIN_UI_IMPLEMENTATION_REPORT.md)
