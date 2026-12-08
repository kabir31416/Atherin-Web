# Atherin — UI Implementation Report

_Date: 2026-12-08 · Branch: `claude/youthful-einstein-cp4ti7`_
_Companion to [`ATHERIN_UI_AUDIT.md`](ATHERIN_UI_AUDIT.md), which was completed before any code changed._

---

## 1. Summary

The site was a single-page Lovable template with a neon-purple theme that presented Atherin as a hosting company. It is now a multi-page, light-first website for a software development and digital technology company. It uses a charcoal / white / silver palette with a deep-orange accent and a few dark, space-inspired sections. The stack is unchanged: React, Vite, Tailwind and shadcn. No new runtime dependencies were added.

**Design references:** neither programming-hero.com nor dribbble.com could be reached from the build environment (the network blocked DNS). The visual direction is based on the brief's description of the references: editorial hero composition, layered space atmosphere, orbital elements, data-style mono labels and strong hierarchy. No content or exact layout was copied.

## 2. Audit findings (abridged — see audit for full detail)

| Finding | Outcome |
| --- | --- |
| Contact form showed "Message sent!" but sent nothing (T1) | **Fixed.** The form now really sends (see §6) |
| Unverifiable testimonials & stats ("10K+ clients", "50ms", 6 named reviews) (T2, T3) | **Removed from the UI.** A data-driven Testimonials section appears automatically when genuine quotes are added |
| FAQ claims not supported elsewhere (live chat/phone 24/7, 20% annual discount, PayPal…) (T4) | **Rewritten** using only facts found on the site |
| Floating tech icons pointed at `/icons/*.png` → every one returned 404; mislabelled (T5) | **Removed** |
| `/src/icons/*.svg` paths worked only in dev, 404 in prod (T6) | **Removed** |
| No `<h1>` (T7) | Each page now has exactly one `<h1>` |
| OG image hosted on lovable.dev, no per-page meta, no sitemap (T8) | **Fixed** (see §8) |
| No reduced-motion handling (T10) | **Fixed** globally |
| `web.whatsapp.com` link was desktop-only (T11) | Replaced with `wa.me` |
| Committed `icons.zip`, unused `placeholder.svg`, `NavLink.tsx`, `HeroParticles` (T12) | **Removed** |
| 3 ESLint errors (T13) | **Fixed** (0 errors; 7 warnings remain, all react-refresh warnings in shadcn files, unchanged from before) |
| Lovable boilerplate README (T14) | **Replaced** |
| Dead "Learn more", "Choose plan" and footer `#` links | **All wired** to real destinations; links that had nowhere real to go were removed |

## 3. Design system

**Tokens** (`tailwind.config.ts`, `src/index.css`)
- Colours:
  - `ink` (charcoal, `#0B0B0D`)
  - `paper` (canvas, `#F5F5F2`)
  - `silver` (neutrals)
  - `ember` (deep orange; `#F0561D` for decoration, `#C2410C` for text and filled buttons, which meets WCAG AA with white text)
  - shadcn HSL variables remapped so existing primitives inherit the theme
- Type: **Inter Tight** for display (fluid `display-2xl / xl / lg` sizes using `clamp()`), **Inter** for body text, **JetBrains Mono** for eyebrows, indices and data callouts. Fonts load via `<link>` with `preconnect` instead of a CSS `@import`, which blocked rendering.
- Shadows `soft / lift / panel / ember`, radius `1rem` base, easing `out-expo`.
- Utilities:
  - `container-site`, `section`, `eyebrow`
  - `surface` / `surface-interactive`, `section-dark`
  - `bg-grid` / `bg-grid-dark`, `starfield`
  - `glass-header`, `glass-panel`
  - `link-underline`, `reveal`
- `cn()` now uses `extendTailwindMerge`, so custom font sizes aren't dropped when combined with colour classes. This was a real bug: section titles rendered at body size until it was fixed.

**Motifs:** hairline grids, orbit rings with orbiting nodes, a sphere lit from behind by an orange "eclipse" rim, mono coordinate labels (24.36°N · 88.84°E, Atherin's Rajshahi location), index numbering (`01 / SERVICES`). Glass is limited to the header and the hero panels.

## 4. Components

| Component | Path | Notes |
| --- | --- | --- |
| `SiteLayout` | `components/layout/` | Skip link, `<main id="main">`, Suspense for lazy pages, scroll restoration + hash scrolling (waits for lazy content) |
| `Header` | `components/layout/` | Pill nav with active state, Client Area + "Start a project" CTA; full-screen mobile menu with `aria-expanded/controls`, Escape to close, scroll lock, closes on navigation |
| `Footer` | `components/layout/` | Dark, grid backdrop, service/company/contact columns, oversized wordmark; social icons render only when real URLs exist |
| `Logo` | `components/brand/` | Dark and light variants generated from the original logo (2642 px / 117 KB → 640 px / ~25 KB) |
| `Button` | `components/ui/button.tsx` | Variants `default` (ink), `accent` (ember), `outline`, `ghost`, `link`, `inverse`, `outlineInverse`; press micro-interaction |
| `SectionHeading`, `PageHero`, `Reveal` | `components/common/` | Consistent headings, inner-page heroes, scroll reveal |
| `ServiceCard`, `ProjectCard`, `PlanCard`, `TechBadge` | `components/common/` | Data-driven cards |
| `FAQList` | `components/common/` | Radix accordion, editorial rows |
| `CTASection` | `components/common/` | Dark eclipse CTA with project + WhatsApp actions |
| `ContactForm` | `components/common/` | See §6 |
| `Testimonials` | `components/common/` | Renders `null` until genuine data exists |
| `HeroVisual` | `components/home/` | CSS/SVG-only 3D-style composition (no images or WebGL): eclipse sphere with lat/long lines, tilted orbit system, four floating UI panels (code, mobile app, deployment, domain search). Pointer parallax on fine pointers; scaled to fit with `ResizeObserver` |

**Hooks:** `usePageMeta` (per-route title, description, canonical, OG, Twitter and robots tags, with no dependency), `useReveal`, `useReducedMotion`.

**Content layer:** `src/data/{site,services,plans,faqs,process,tech,projects,testimonials}.ts`. All copy and business data can be edited without touching layout code.

## 5. Pages

| Route | Content |
| --- | --- |
| `/` | Hero → services marquee → brand intro (Build / Run / Grow) → services overview (6 featured + infrastructure band) → Why Atherin → selected work → technology → process (dark) → testimonials (hidden until data exists) → FAQ → CTA |
| `/services` | 4 categories (Development, Infrastructure, Business Solutions, Design & Care) and 13 services, each with an anchor, description, deliverables and a "Discuss…" link that preselects the service on the contact form |
| `/portfolio` | Project grid with category filter, driven by `projects.ts`. While empty: an honest "case studies on request" panel plus a "what we build" index |
| `/pricing` | Original hosting plans kept verbatim (Starter $125, Pro $200, Enterprise $285, all features), Client Area link, hosting FAQ |
| `/about` | Introduction, mission, vision, values, why work with us, process |
| `/contact` | Inquiry form, email, WhatsApp, office address, Client Area |
| `*` | Branded 404 (`noindex`) |

Old one-page anchors keep working:
- `/#services`, `/#faq` and `/#why-atherin` still scroll on the home page.
- `/#pricing` redirects to `/pricing`, and `/#contact` redirects to `/contact`.

Inner pages are code-split.

## 6. Functionality preserved / fixed

- **Contact form:** this was previously a fake success toast. It now works in one of two ways:
  - **With `VITE_CONTACT_ENDPOINT` set:** the form POSTs JSON. Success is shown only after a 2xx response; otherwise a real error appears with fallback channels.
  - **Without an endpoint (the current default):** the visitor's email app opens with the inquiry prefilled to support@atherin.cc, or WhatsApp opens with the message prefilled. The status text says exactly that.
  - Also added: native validation, labelled fields, a honeypot field, and prefill from `?service=` and `?plan=`.
- **Client Area** (`https://client.atherin.cc/`): kept in the header, mobile menu, footer, pricing, services and contact pages.
- **Hosting plans:** data preserved verbatim; "Choose plan" now opens the contact form with the plan prefilled (before, it did nothing).
- **Contact details** (email, WhatsApp, address): preserved.
- **No backend, authentication, analytics or API integrations existed**, so there was nothing else to preserve. The unused React Query, Tooltip and dual-Toaster providers were removed from `App.tsx`; their packages are still installed.

## 7. Removed / refactored

- Removed:
  - `src/components/sections/*` (7 files)
  - `src/components/hero/*`
  - `NavLink.tsx`
  - `src/icons/*` (broken, mislabelled tech PNGs and stray SVGs)
  - `src/icons.zip`
  - `public/placeholder.svg`
- Moved: `src/icons/wlogo.png` → `src/assets/brand/logo-source-white.png`. This is the original high-resolution source, kept but not bundled.
- Purple theme CSS (`.hero`, `.side-grid`, `.glass-card*`, gradient-neon…) replaced by the token system.
- `tailwind.config.ts`: ESM plugin import, content globs narrowed to `index.html` and `src/`.

## 8. SEO & performance

- Unique `<title>`, meta description, canonical and OG/Twitter tags per route. New 1200×630 `og-image.png` on `atherin.cc`. `Organization` JSON-LD with the real contact details. `sitemap.xml`; `robots.txt` references it. A `<noscript>` fallback.
- One `<h1>` per page and a logical heading order (verified with axe).
- JS: **392 KB → 272 KB** for the main chunk (124 → 86 KB gzip), with pages lazy-loaded at 1–10 KB each. Logo asset 117 KB → 25 KB. The hero is entirely CSS/SVG: no images, video or 3D libraries.
- Animations use only transforms and opacity. The parallax runs through `requestAnimationFrame` and is disabled for coarse pointers and reduced motion. All animation is disabled under `prefers-reduced-motion`, and reveal content stays visible there (verified).

## 9. Testing results

All checks were run against the **production build** (`vite build` + `vite preview`) with Playwright/Chromium.

| Check | Result |
| --- | --- |
| `tsc --noEmit` | ✅ pass |
| `npm run lint` | ✅ 0 errors (7 pre-existing shadcn react-refresh warnings) |
| `npm run build` | ✅ pass |
| 7 routes × 3 viewports (1440, 820, 375): console errors/warnings, failed requests, HTTP ≥ 400, broken images | ✅ none |
| Horizontal overflow (all 21 combinations) | ✅ none (one mobile `/services` overflow was found and fixed) |
| Titles / descriptions / canonical per route | ✅ correct |
| axe-core (WCAG 2 A/AA + best practice), all routes | ✅ 0 violations (contrast and heading-order issues found and fixed) |
| Reduced motion: hidden reveal content | ✅ 0 elements hidden |
| Mobile menu: open, scroll lock, Escape, navigate & auto-close | ✅ |
| Legacy anchors `/#pricing`, `/#contact`, `/#faq` | ✅ |
| Deep links `/services#web-hosting`, service-card links | ✅ |
| FAQ accordion | ✅ |
| Plan CTA prefills the contact form | ✅ |
| Form: required validation, email handoff status, no fake success, WhatsApp handoff | ✅ |
| Form with endpoint: 500 → error shown, 200 → success, JSON payload | ✅ (network mocked) |

Lighthouse was not run: the CLI isn't installed in this environment and the site can't be reached from outside it. Run it after deploying.

## 10. Remaining issues & owner actions

1. **Contact backend:** choose a form service or API and set `VITE_CONTACT_ENDPOINT` at build time. Until then the form uses the visitor's email app or WhatsApp. That is honest, but some visitors won't complete the send.
2. **Portfolio:** add genuine projects to `src/data/projects.ts`, with images in `public/projects/` (WebP, about 1600 × 1000). The home and portfolio sections switch over automatically.
3. **Testimonials:** add only genuine, permitted quotes to `src/data/testimonials.ts`.
4. **Social links:** add real URLs in `src/data/site.ts` (icons are hidden while empty).
5. **Copy to review:** please confirm these, since they describe how Atherin works and were written from the brief, not from repository data:
   - the process steps
   - the mission, vision and values statements
   - the FAQ answers about project kickoff and pricing
   - the technology list in `tech.ts`
6. **Brand mark:** the logo mark is still the original purple/magenta gradient, which clashes slightly with the orange palette. Consider an ember/ink version of the mark and favicon. It was not changed because it is your brand asset.
7. **Hosting plan inconsistencies (kept verbatim):** "Priority 24/7 Support" is listed on the Starter plan, and the period reads "/fixed". Please check these are intended.
8. **Unused dependencies:** about 40 unused shadcn component files and their packages remain: `recharts`, `cmdk`, `vaul`, `embla-carousel-react`, `react-day-picker`, `input-otp`, `react-resizable-panels`, `react-hook-form`, `zod`, `@tanstack/react-query`, `next-themes` and about 20 Radix packages. Tree-shaking keeps them out of the bundle. Remove them in a separate cleanup if you won't use them.
9. **Two lockfiles** (`package-lock.json` and `bun.lockb`): keep the one your deploy uses.
10. **SPA fallback:** make sure the host serves `index.html` for `/services`, `/about` and the other routes. Lovable hosting, Netlify, Vercel and Cloudflare Pages do this by default or with a one-line rule.
11. The legal pages (privacy, terms) that the old footer linked to as `#` don't exist. Add them if required for your market.

---

# Round 2: 3D polish & refinement

_Date: 2026-12-08 · Branch: `claude/youthful-einstein-cp4ti7`. Audit: "Audit 2" in [`ATHERIN_UI_AUDIT.md`](ATHERIN_UI_AUDIT.md)._

## R2.1 Summary

This round refined the round-1 site; it was not a rebuild. Routes, the contact form logic, the data files, the legacy anchor redirects and the pricing were all kept. The changes:

- the brief's exact palette (#F7F7F5 / #E9E9E7 / #C8C8C6 / #929292 / #242424 / #111111, accent #E87532)
- a metallic 3D hero centerpiece
- 3D service illustrations
- restrained cybersecurity accents
- a Services mega-dropdown
- the homepage regrouped into six service groups
- tech logos, an editorial portfolio treatment and a six-step process
- tilt, magnetic and parallax interactions

**References:** web.programming-hero.com and finite.global could not be reached from the build environment (DNS was blocked), so I worked from the brief's description of them. Nothing was copied.

## R2.2 3D technology decision

| Option | Verdict |
| --- | --- |
| Spline / React Three Fiber + drei | Rejected. Large runtime, and R3F/drei add a React reconciler layer we don't need for one scene |
| CSS 3D only | Can't produce convincing chrome or metal reflections |
| **Vanilla three.js, one lazy chunk + pre-rendered stills** | **Chosen** |

- **Live hero** (`src/three/hero-runtime.ts`, 138 KB gzip, its own chunk).
  - Loads only when every condition holds: WebGL2, a fine pointer, width ≥ 1024 px, no `prefers-reduced-motion`, `deviceMemory` ≥ 4, ≥ 4 CPU cores, no Save-Data.
  - It is imported during idle time after first paint, renders only while on screen and while the tab is visible, and caps DPR at 1.75.
  - Pointer and scroll give a damped rotation.
- **Fallback / poster:** `public/3d/hero.webp` (62 KB) has the same framing as the live scene, so the cross-fade doesn't jump. Mobile, reduced-motion and low-power devices only ever get this image.
- **Service visuals** (modules, browser, phone, globe, flow, shield) plus `core.webp` (the hero without its glass plate, for dark backgrounds) are rendered offline from the same scene kit by `scripts/render-3d/render.mjs`. That is a Playwright + SwiftShader authoring script and is not shipped. Together the eight WebP files are 264 KB, and all but the hero are lazy-loaded.
- **New dependencies:** `three` (runtime, used only in the lazy chunk) and `@types/three` (dev).

## R2.3 Changes

- **Design tokens:**
  - `ink` / `paper` / `silver` / `ember` scales remapped to the brief's palette
  - a `display-hero` size
  - an `out-expo` easing
  - shadows retinted
  - `cn()` taught the custom font sizes
  - Contrast rules: white on #E87532 is only 2.99, so accent buttons use dark text (6.3). Orange text uses #A84A15 (5.4 on paper).
- **Header:**
  - Services mega-dropdown: six groups with 3D thumbnails and an "All services" link. It opens on hover with a small delay and on keyboard Enter/Space. Escape closes it and returns focus. It also closes on an outside click, on blur and on navigation.
  - The mobile menu gets an expandable Services list.
  - "Work" was renamed "Portfolio". The Contact CTA reads "Start a Project".
- **Hero:**
  - New headline and copy from the brief.
  - Magnetic "Start a Project" and "Explore Our Solutions" CTAs.
  - The 3D centerpiece, surrounded by floating terminal, encrypted-connection and domain-search panels.
  - A six-group index strip underneath.
- **Services overview:** a bento grid of six `ServiceGroupCard`s (tilt, lifting 3D image, the services in each group). Group → service mapping is in `src/data/services.ts`. All 13 service slugs and `/services#<slug>` anchors still work, and `/services#<group>` anchors were added.
- **Why Atherin:** a charcoal section with a circuit-style `NetworkBackdrop`, five value rows, and a "Secure by design" console.
  - The console lists only practices backed by existing plans and services: SSL/TLS, secure authentication, role-based access, backups, staging and security updates.
  - It shows no stats or certifications.
- **Tech stack:** 15 cells with monochrome logos (Simple Icons paths, vendored, CC0). Items without a logo get a monogram.
- **Portfolio:** editorial alternating layout once real projects exist in `projects.ts`. Until then an honest panel offers "Request case studies" and shows no invented work.
- **Process:** Discover → Plan → Design → Develop → Test & Secure → Launch & Support, with a connector line that draws in.
- **CTA:** "Have an idea? Let's engineer it." on charcoal, with the 3D core rising out of the panel.
- **Footer:** "Solutions" column lists the six groups.
- **Inner pages:**
  - `PageHero` gained a network backdrop and an optional 3D visual on desktop.
  - The Services page is grouped into six sections, each with a sticky intro. Hosting plans and the Client Area appear under Cloud.
- **Interactions:** `useMagnetic` and `useTilt` (fine pointers only, disabled under reduced motion), plus scan-line, status-dot and trace animations. All are disabled by the global reduced-motion rule.
- **Removed:** `CapabilityMarquee`, `IntroSection`, `HeroVisual` and `ServiceCard`, which had been replaced.

## R2.4 Test results (production build, `vite preview`)

| Check | Result |
| --- | --- |
| `tsc --noEmit` | ✅ 0 errors |
| `npm run build` | ✅ main chunk 294 KB (96 KB gz); `hero-runtime` 553 KB (138 KB gz), lazy |
| `npm run lint` | ✅ 0 errors (7 pre-existing shadcn react-refresh warnings) |
| 7 routes × 3 viewports (1440 / 820 / 375) | ✅ no console errors, no page errors, no failed requests, no 4xx/5xx, no broken images, no horizontal overflow; one `<h1>` and a meta description per page |
| Functional (22 checks) | ✅ mobile menu + scroll lock + Escape; **Services dropdown keyboard open, Escape closes and returns focus, item navigation**; mobile Services expander; legacy `/#pricing`, `/#contact`, `/#faq`; deep links `/services#web-hosting`, `/services#mobile`; FAQ accordion; plan → contact prefill; required-field validation; mailto / WhatsApp handoff with honest status |
| Contact endpoint mode (`VITE_CONTACT_ENDPOINT` set, mocked) | ✅ a 500 shows a real error, a 2xx shows success, payload posted as JSON |
| axe-core (WCAG 2 A/AA), all routes | ✅ 0 violations |
| Reduced motion | ✅ no WebGL chunk is requested, every reveal element is visible, no animations run |
| WebGL loading | ✅ desktop loads `hero-runtime`; desktop with reduced motion and a 375 px touch device don't |
| Layout shift (home) | ✅ CLS 0.009 on desktop, 0 on mobile (the poster reserves the space) |

**Bug found and fixed during QA:**
- On mouse devices, hovering opened the Services dropdown and a click then toggled it shut. A mouse click on a hover-capable device now keeps it open; keyboard and touch still toggle it.
- Two decorative texts failed axe contrast. The cipher strip is now CSS-generated content, and the monogram fallbacks use #5C5C5C.

**Note:** when Playwright takes a screenshot of the WebGL canvas, Chromium logs "GPU stall due to ReadPixels" warnings. That is caused by the screenshot, not the app, and doesn't happen in normal browsing.

## R2.5 Remaining issues & owner actions

1. **Logo:** `public/logo*.png` is still the original purple wordmark and is the one off-palette element. It needs a monochrome or orange version from the brand owner.
2. **Portfolio and testimonials:** these stay empty until genuine projects and client quotes are added to `src/data/projects.ts` and `testimonials.ts`.
3. **Social links:** none are set in `site.ts`, so none are shown.
4. **Copy review:** the hero and section copy follow the brief. The owner should confirm every service and security statement matches what Atherin actually delivers.
5. **Reference sites:** not reviewed (unreachable from here). A design pass against them is worth doing once they can be reached.
6. **Not yet measured:** Lighthouse and real-device GPU performance (only SwiftShader was available here). The runtime pauses when off-screen and caps DPR, but test it on a low-end laptop.
7. **OG image:** `public/og-image.png` was regenerated in round 1. It could be refreshed with the new 3D centerpiece.
8. **Contact endpoint:** set `VITE_CONTACT_ENDPOINT` in the hosting environment to enable direct submission.
