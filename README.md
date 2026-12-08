# Atherin — website

Marketing website for **Atherin**, a software development & digital technology company
(websites, web & mobile apps, custom software, e-commerce, automation, domains and hosting).

## Stack

- React 18 + TypeScript, Vite 5
- Tailwind CSS 3 with Atherin design tokens (`tailwind.config.ts`, `src/index.css`)
- shadcn/ui (Radix) primitives in `src/components/ui`
- React Router 6 (code-split pages), Lucide icons — no animation library (CSS + `IntersectionObserver`)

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
| `services.ts` | Service categories and the 13 services |
| `plans.ts` | Hosting plans and prices |
| `faqs.ts` | General and hosting FAQs |
| `process.ts` | Delivery process and "why Atherin" points |
| `tech.ts` | Technology stack badges |
| `projects.ts` | Portfolio — add genuine projects; sections appear automatically |
| `testimonials.ts` | Client quotes — add genuine ones; the section appears automatically |

## Contact form

Set `VITE_CONTACT_ENDPOINT` (see `.env.example`) to post inquiries to a form service or API.
Without it, the form hands the message to the visitor's email app or WhatsApp — it never shows a
fake "sent" message.

## Routes

`/`, `/services`, `/portfolio`, `/pricing`, `/about`, `/contact` and a branded 404.
The host must serve `index.html` for unknown paths (SPA fallback).

Docs: [`docs/ATHERIN_UI_AUDIT.md`](docs/ATHERIN_UI_AUDIT.md) ·
[`docs/ATHERIN_UI_IMPLEMENTATION_REPORT.md`](docs/ATHERIN_UI_IMPLEMENTATION_REPORT.md)
