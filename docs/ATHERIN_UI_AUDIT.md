# Atherin — UI / Technical Audit

_Audit 3 (dark futuristic transformation) is at the top. Audits 2 and 1 follow, kept for history._

---

# Audit 3 — Dark futuristic transformation & motion upgrade

_Date: 2026-12-08 · Baseline: `main` @ 63b3a4b (rounds 1 and 2 merged)._

## A3.1 What exists (kept)

| Area | State | Decision |
| --- | --- | --- |
| Architecture | Vite + React 18 + TS + Tailwind + shadcn. Pages are lazy-loaded through `SiteLayout`; all content lives in `src/data/*` | **Keep.** Visual layer only |
| Routes | `/`, `/services`, `/portfolio`, `/pricing`, `/about`, `/contact`, 404, plus legacy hash redirects | **Keep unchanged** |
| Business logic | Contact form (endpoint POST, honest mailto/WhatsApp handoff, honeypot, prefill), plan → contact prefill, Client Area link | **Keep unchanged.** Restyle only |
| 3D | Vanilla three.js scene kit (`src/three/scene.ts`), a lazy hero runtime on capable desktops, pre-rendered WebP stills elsewhere, offline renderer `scripts/render-3d` | **Keep the architecture.** Re-light and re-model for a dark stage |
| Motion | `Reveal` (IntersectionObserver), `useTilt`, `useMagnetic`, scan line, trace, status dot; global reduced-motion rule | **Extend.** No animation library needed |
| Logo | `logo-light.png` (white wordmark + violet mark) already exists | Use the light variant everywhere; the violet mark now fits the gradient palette |

## A3.2 Design weaknesses (why it reads "ordinary")

1. **Light-first canvas.** #F7F7F5 paper with charcoal text and one charcoal section per page reads like a conventional agency template. The brief requires dark-first.
2. **Single-accent palette.** Orange is the only colour. There are no gradients, no lighting, and no colour in the 3D, so nothing feels cinematic.
3. **Conservative typography.** One sans family at one weight range. The hero is large but polite. There is no contrast in typeface, no italics, no gradient emphasis and no animated text entrance.
4. **3D lit for a white page.** A neutral RoomEnvironment gives grey reflections. Against a dark canvas the chrome would look flat. It needs coloured (orange/violet/pink) reflections and rim light.
5. **Section sameness.** Services, Why, Tech and Portfolio are all "heading + grid of rounded cards". The rhythm is predictable.
6. **Motion is entrance-only.** Every section uses the same fade-up. There is no scroll-linked storytelling, ambient motion, cursor light or page transitions.
7. **Tech stack** is a static logo grid with little presence.
8. **Portfolio** has no projects yet (correctly, since nothing is invented). The fallback is a static image grid with no interaction.
9. **Process** is a horizontal row of six equal items. The line draws in once and has no scroll relationship.
10. **CTA and footer** are tidy but not memorable. There is no signature brand moment at the end of the page.
11. **Header** is a light glass bar. It needs a transparent dark treatment that condenses on scroll, and a dark dropdown.
12. **Tokens** are named for a light system (`paper`, `ink`, `silver`), so a "dark mode" would mean inverting semantics everywhere. Cleaner to replace them with explicit dark surface, text and aura tokens.

## A3.3 Plan

1. **Tokens.** Replace `paper/ink/silver/ember` with:
   - `night` surfaces: #09090D, #111116, #17171F, #20202A, border #30303B
   - `mist` text: #F5F5F7, #A3A3B0, #737380
   - `flare` orange: #FF743D
   - `aura` gradient stops: violet, pink, electric blue
   - Plus gradient presets, glow shadows, motion timings, and shadcn variables remapped to dark.
2. **Typography.**
   - Inter Tight at heavier weights for oversized uppercase display type.
   - Add **Instrument Serif italic** (one Google Fonts style, no package) for selected italic keywords.
   - Animated gradient text and a masked line-by-line headline entrance.
3. **3D.**
   - Smooth chrome sphere core inside a wireframe orbital shell, rings, glass shards, particles.
   - A custom PMREM environment of emissive orange, violet, pink and blue panels for coloured reflections.
   - Re-render all stills with the new lighting.
4. **Motion system.**
   - Ambient gradient orbs, a drifting grid and a cursor-following spotlight (CSS variables, one listener).
   - Spotlight glowing borders on cards.
   - Scroll-progress hook for scroll-linked effects: hero parallax, word-by-word statement highlight, process timeline fill.
   - Infinite logo marquee, route-change transition.
   - All of it is disabled under reduced motion.
5. **Sections.** Give each section its own layout:
   - Services: bento cards with per-group colour light
   - Why: scroll-highlighted statement plus value list plus security console
   - Tech: dual marquee plus grouped index
   - Portfolio: hover-preview list, with no fabricated projects
   - Process: sticky, scroll-filled vertical timeline
   - CTA: cinematic gradient type with the 3D core
   - Footer: giant outlined wordmark
6. **Inner pages and components.** Restyle every page and the form for dark. No logic changes.
7. **QA.** Run build, lint, route × viewport sweep, functional checks, the endpoint test, axe and reduced-motion checks. Then the report.

Reference sites (web.programming-hero.com, finite.global) were again unreachable from the build environment (DNS blocked). I worked from the brief's description of them and copied nothing.

---

This document holds two audits. **Audit 2** (below) was written before the 3D polish & refinement round. **Audit 1** (further down) documents the original Lovable template and drove the first redesign (PR #1, merged).

---

## Audit 2 — 3D polish & refinement round

_Date: 2026-12-08 · Base: `main` @ `2f82b94` (PR #1 merged)_

### 2.1 Architecture as found

| Area | State |
| --- | --- |
| Stack | React 18.3 + TypeScript 5.8, Vite 5.4 (SWC), Tailwind 3.4, shadcn/ui (Radix), React Router 6, Lucide |
| Routes | `/`, `/services`, `/portfolio`, `/pricing`, `/about`, `/contact`, `*` (404). Inner pages lazy-loaded. Legacy anchors `/#pricing`, `/#contact` redirect; `/#services`, `/#faq`, `/#why-atherin` scroll |
| Layout | `SiteLayout` (skip link, Suspense, scroll/hash manager) → `Header`, `<main>`, `Footer` |
| Content | All business data in `src/data/*` (site, services, plans, faqs, process, tech, projects, testimonials) |
| Backend / APIs | None in repo. Contact form posts JSON to `VITE_CONTACT_ENDPOINT` when set, otherwise email/WhatsApp hand-off (honest status). Client Area at `client.atherin.cc` |
| Animation | CSS keyframes + `IntersectionObserver` reveal (`useReveal`), pointer parallax in `HeroVisual`; global `prefers-reduced-motion` handling |
| 3D | **None real.** Hero "sphere" is CSS gradients + SVG lines; no WebGL |
| Assets | Logo light/dark PNG (~25 KB each), `og-image.png`, favicon (purple, original brand) |
| Bundle | Main JS 272 KB (86 KB gzip), CSS 90 KB (15.6 KB gzip), pages 1–10 KB each |
| Quality baseline | tsc ✅, lint 0 errors, build ✅, axe 0 violations, no overflow/console errors on 7 routes × 3 viewports |

### 2.2 Gaps against the new brief

**Visual identity**
1. Palette is paper/ink with a bright ember `#F0561D` — needs to become a **monochrome off-white → graphite scale with a burnt-orange `#E87532` accent** used sparingly.
2. Accent is overused: hero headline words, CTA fills, eyebrow dots, ticks, FAQ states. The new direction wants orange only on buttons, key highlights and interactive states.
3. No **real 3D**: the brief makes a metallic/chrome 3D centerpiece a high priority. Current hero reads as flat illustration.
4. Service cards are icon tiles — the brief asks for **3D-style illustrations per service group** (browser, phone, cloud/server, shield, modules, globe).
5. Typography is good (Inter Tight / Inter / JetBrains Mono) but hero headline uses an orange word; needs a quieter, more editorial treatment (Finite-style restraint) with a bolder scale (Programming-Hero-style confidence).
6. No **cybersecurity accent language** (network nodes, scan lines, status indicators, encrypted patterns).

**Information architecture**
7. Navigation has no **Services dropdown**.
8. Home services overview shows 6 individual services; the brief asks for **6 numbered groups**: Software Development, Web & Digital Experiences, Mobile Applications, Cloud/Domain/Hosting, Business Automation, Custom Enterprise Solutions.
9. Process has 5 steps; brief asks for **6** (Discover, Plan, Design, Develop, Test & Secure, Launch & Support).
10. "Why Atherin" has 4 points; brief proposes 5 themes incl. security-conscious development.
11. Tech stack uses text badges; brief asks for **restrained (monochrome) technology logos**.
12. Hero copy & CTAs need updating ("Engineering digital experiences…", "Start a Project", "Explore Our Solutions"); closing CTA "Have an idea? Let's engineer it."

**Interaction**
13. No magnetic buttons; card hover is a simple lift; no animated technical patterns.

**Technical**
14. `/services` page categories (4) must map onto the new 6 groups; deep links `/services#<service-slug>` must keep working (used by footer, portfolio and cards).
15. Contact form `?service=` prefill uses service titles — must keep working after the re-grouping.
16. Brand mark (purple) still clashes with the palette — **unchanged** (owner's asset; noted again).

### 2.3 Not changed (verified working, preserve)

Routes and legacy anchors; contact form (endpoint + hand-off modes, validation, honeypot, prefill); Client Area links; hosting plan data (verbatim); per-route SEO (`usePageMeta`), JSON-LD, sitemap; skip link; mobile menu a11y (aria-expanded, Escape, scroll lock); reduced-motion support; honest empty states for portfolio/testimonials.

### 2.4 3D technology decision

| Option | Cost | Verdict |
| --- | --- | --- |
| Spline runtime | ~500 KB+, external scene hosting | ✗ heavy, external dependency |
| React Three Fiber + Drei | three + ~150 KB extra, React reconciler | ✗ overkill for one scene |
| **Vanilla Three.js, lazy-loaded** | ~130–150 KB gzip, loaded only on capable desktops after first paint | ✓ hero centerpiece |
| **Pre-rendered Three.js stills (WebP)** | ~10–40 KB per image, zero runtime JS | ✓ service illustrations + hero poster/fallback |
| CSS 3D transforms | 0 KB | ✓ floating UI panels, tilt interactions |

Plan:
- **Hero**: real-time Three.js scene (chrome geodesic core, wireframe shell, orbital chrome rings, data nodes, burnt-orange rim light, pointer-reactive). Loaded via dynamic `import()` only when: WebGL available, fine pointer, viewport ≥ 1024 px, no reduced-motion, `deviceMemory` ≥ 4 (when exposed). Render loop pauses off-screen / in hidden tabs; DPR capped at 1.75.
- **Fallback / poster**: the same scene pre-rendered to WebP at build-authoring time and shown immediately (no layout shift) — and permanently on mobile, tablets, low-power devices and reduced motion.
- **Service illustrations**: six small chrome/glass objects rendered offline with the same lighting rig → consistent material language, no runtime cost.
- No Framer Motion: existing CSS + IntersectionObserver approach is sufficient; add a tiny `useMagnetic` hook.

### 2.5 Redesign plan

1. Tokens: `#F7F7F5 / #E9E9E7 / #C8C8C6 / #929292 / #242424 / #111111` + accent `#E87532` (fill, with charcoal text — 6.3:1) and `#A84A15` (accent text on light — 5.4:1). Muted body text `#5C5C5C` (6.2:1).
2. Header: Services dropdown (6 groups, keyboard accessible), Portfolio, Pricing, About, Contact CTA; mobile menu with expandable services.
3. Hero: new copy, large typographic composition, WebGL centerpiece + poster fallback, floating terminal/security panels, scan-line and network-node accents.
4. Services overview: 6 numbered groups with 3D renders, hover tilt, "Explore" links to `/services#<group>`.
5. Services page: reorganised into the 6 groups (+ ongoing support); all existing service anchors preserved.
6. Why Atherin: 5 themes, with a security panel (only real capabilities: SSL, backups, staging from the hosting plans).
7. Tech stack: monochrome SVG logos (paths vendored from Simple Icons, CC0 — no runtime dependency).
8. Portfolio: editorial large-preview layout (still data-driven, honest empty state).
9. Process: 6 steps with an animated connecting line.
10. CTA: "Have an idea? Let's engineer it." Footer: refined.
11. QA: build, lint, tsc, routes × viewports, console, overflow, axe, functional tests, WebGL on/off paths, performance (bundle + paint timing).

---

## Audit 1 — Original Lovable template (historical)

_Audit date: 2026-12-08 · Branch: `claude/youthful-einstein-cp4ti7` · Baseline commit: `b50dbbc first commit`_

This audit was carried out **before** any redesign work. It records the state of the repository as found, and the decisions that drive the implementation.

---

### 1. Architecture overview

| Area | Finding |
| --- | --- |
| Origin | Generated by **Lovable** (`lovable-tagger` dev plugin, Lovable README, Lovable OG image). |
| Framework | **React 18.3** + **TypeScript 5.8**, bundled with **Vite 5.4** (`@vitejs/plugin-react-swc`). |
| Styling | **Tailwind CSS 3.4** + `tailwindcss-animate`, **shadcn/ui** (Radix primitives) in `src/components/ui`. |
| Routing | `react-router-dom` 6 with `BrowserRouter`. Only two routes: `/` and `*` (404). |
| State / data | `@tanstack/react-query` provider mounted, but **no queries exist**. |
| Backend | **None.** No API client, no serverless functions, no env variables in use. |
| External systems | Client area / billing at `https://client.atherin.cc/` (linked from the header). |
| Package managers | Both `package-lock.json` **and** `bun.lockb` are committed (two sources of truth). |

### Folder structure (as found)

```
src/
  App.tsx, main.tsx, index.css
  pages/            Index.tsx (one-page site), NotFound.tsx
  components/
    layout/         Header.tsx, Footer.tsx
    sections/       Hero, Services, Pricing, WhyAtherin, Reviews, FAQ, Contact
    hero/           FloatingTechIcons.tsx, HeroParticles.tsx (unused)
    ui/             49 shadcn components (≈ 40 unused)
    NavLink.tsx     (unused)
  hooks/            use-toast.ts, use-mobile.tsx (unused)
  icons/            PNG/SVG assets + logo (wlogo.png)
  icons.zip         ← duplicate archive of src/icons committed to git
public/             favicon.png, placeholder.svg (unused), robots.txt
```

### Existing pages and sections

`/` renders, in order: Header → Hero → Services → Pricing → Why Atherin → Reviews → FAQ → Contact → Footer. Navigation is purely in-page (`scrollIntoView`).

---

### 2. Current UI problems

1. **Brand positioning is wrong for the business.** Headline "Future-ready infrastructure for modern businesses" and copy "Domains, Hosting, VPS…" position Atherin as a hosting company. App development, custom software, WordPress, e-commerce, automation and UI/UX are absent.
2. **Palette does not match the requested identity.** Whole site is a dark neon purple/magenta theme; the brief asks for light-first black/white/silver with a deep-orange accent.
3. **Generic "AI template" look**: six identical glass cards per section, gradient text on every heading, glow blobs, particles, floating logos.
4. **Hero has no real visual.** Centered text over a grid with six floating tech logos (hidden on mobile); nothing communicates software, apps, cloud and code.
5. **Logo only exists as a white wordmark** (`wlogo.png`, 2642×564, 117 KB) — unusable on light backgrounds and ~10× larger than needed.
6. **Typography**: `Space Grotesk` + `Plus Jakarta Sans` loaded from Google Fonts; Tailwind config references `Inter`, which is never loaded. No consistent type scale.
7. **Repeated inline styles** (`style={{ background: 'rgba(168,85,247,0.1)' … }}`) copy-pasted across sections instead of tokens.

### 3. UX problems

1. Single long page — no dedicated pages for services, work, about or contact; nothing to link to or rank.
2. Service cards have **"Learn more" buttons that do nothing**.
3. Pricing **"Choose plan" buttons do nothing**.
4. Footer: About, Careers, Blog, Help Center, Documentation, Status, Privacy, Terms, Cookie Policy and all four social icons link to `#`.
5. Mobile menu has no focus management / Escape handling, no body scroll lock.
6. Hero CTA "View Plans" leads to hosting plans — the wrong primary action for a development agency.

### 4. Technical problems & bugs

| # | Severity | Problem |
| --- | --- | --- |
| T1 | **Critical** | **Contact form is fake.** `handleSubmit` only shows a toast "Message sent! We'll get back to you within 24 hours" and clears the form — **no message is sent anywhere**. Leads are silently lost. |
| T2 | **High** | **Unverifiable testimonials.** Six reviews (e.g. "Sarah Mitchell, CEO, TechStart Inc.") with template-style names and claims ("migrated 50+ domains", "40% improvement"). No evidence they are genuine. |
| T3 | **High** | **Unverifiable statistics**: "10K+ Happy Clients", "50ms Avg. Response", "Trusted by thousands". |
| T4 | High | FAQ claims "24/7 support via live chat, email, and phone", "20% annual discount", "PayPal", "dedicated project manager", "priority response under 15 minutes" — none supported elsewhere, and "monthly and annual billing" contradicts plans priced as `/fixed`. |
| T5 | High | `FloatingTechIcons` loads `/icons/*.png`, but the files live in `src/icons/` → **all six images 404** in dev and production. Labels are also wrong ("React" → `linux.png`, "Tailwind" → `html.png`). |
| T6 | High | `ServicesSection` uses `src="/src/icons/triangle.svg"` — works in dev only; **404 in production build**. |
| T7 | Medium | No `<h1>` anywhere — hero headline is an `<h2>`. |
| T8 | Medium | OG/Twitter image points to `lovable.dev`; `twitter:site @Atherin` unverified; no per-page titles/descriptions; no sitemap. |
| T9 | Medium | `FloatingTechIcons` injects a `<style>` tag per icon on every render; `HeroParticles` unused. |
| T10 | Medium | No `prefers-reduced-motion` handling for any animation. |
| T11 | Low | WhatsApp link uses `web.whatsapp.com/send` (desktop-only); `wa.me` works on all devices. |
| T12 | Low | `src/icons.zip` committed (263 KB) duplicate; `public/placeholder.svg` unused. |
| T13 | Low | ESLint: 3 errors (empty interfaces in shadcn `command.tsx`/`textarea.tsx`, `require()` in `tailwind.config.ts`). |
| T14 | Low | README is Lovable boilerplate with `REPLACE_WITH_PROJECT_ID`. |
| T15 | Low | Hard-coded colours everywhere (`rgba(168,85,247,…)`), several `.hero`/`.side-grid` global classes leaking from `index.css`. |
| T16 | Info | `next-themes` installed but no theme switching; `sonner` and shadcn `toast` both mounted. |

### 5. Accessibility findings

- No skip link; no `<h1>`; decorative images (`FloatingTechIcons`) given alt text, meaningful ones inconsistent.
- Form labels exist (good) but the Select has no programmatic label association.
- Purple-on-dark muted text (`270 15% 75%` on near-black) is OK, but gradient text on dark has variable contrast.
- Social icons have `aria-label` (good) but point nowhere.
- Mobile menu toggle lacks `aria-expanded` / `aria-controls`.

### 6. Performance findings

- Production JS: **392 KB (124 KB gzip)** in a single chunk; CSS 71 KB.
- 117 KB logo PNG for a 140 px-wide display.
- Google Fonts loaded via CSS `@import` (render-blocking, no `preconnect`).
- Large blurred, fixed radial gradients on `body` + `backdrop-filter` on many cards = expensive paint on low-end mobiles.

### 7. Dependency audit

Used by the site: `react`, `react-dom`, `react-router-dom`, `lucide-react`, `@radix-ui/react-accordion`, `@radix-ui/react-select`, `@radix-ui/react-toast`, `@radix-ui/react-tooltip`, `@radix-ui/react-slot`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss-animate`, `sonner`, `@tanstack/react-query`.

Installed but only referenced from unused shadcn components: `cmdk`, `date-fns`, `react-day-picker`, `embla-carousel-react`, `input-otp`, `recharts`, `react-resizable-panels`, `vaul`, `react-hook-form`, `@hookform/resolvers`, `zod`, `next-themes` (sonner only), and ~20 Radix packages.

**Decision:** unused shadcn component files are tree-shaken out of the bundle (they cost nothing at runtime) and are part of the shadcn scaffold the owner may use later. They are **retained** for now and listed for a later cleanup; removing ~40 files and ~30 dependencies is a separate, low-risk-but-noisy change that should be its own commit/PR. No new runtime dependencies will be added (animations use CSS + `IntersectionObserver`).

---

### 8. Keep / Improve / Refactor / Remove / Replace

| Item | Decision |
| --- | --- |
| Vite + React + TS + Tailwind + shadcn stack | **Keep** |
| `react-router-dom` | **Keep**, expand to real routes |
| Hosting plans (Starter $125 / Pro $200 / Enterprise $285, features) | **Keep** data verbatim — genuine business offer — move to `/pricing`, make buttons functional |
| Contact details (support@atherin.cc, WhatsApp +880 1410 777515, Puthia, Rajshahi) | **Keep** — genuine data |
| Client Area link `client.atherin.cc` | **Keep** in header & pricing |
| shadcn `accordion`, `select`, `input`, `textarea`, `button`, toast | **Keep / restyle** |
| Header, Footer | **Refactor** into design-system layout components |
| Hero | **Replace** with new composition |
| Services section | **Replace** — full service catalogue in 3 categories |
| Why Atherin | **Improve** — remove unverifiable stats |
| FAQ | **Refactor** — remove unsupported claims, add development-oriented questions |
| Contact form | **Fix** — real submission (see §9) |
| Reviews (testimonials) | **Remove from UI** (unverifiable); component kept data-driven, renders only when genuine data is supplied |
| "10K+ clients", "50ms" stats | **Remove** |
| ML / Cyber-security "Coming soon" cards | **Remove** — not part of the requested service list |
| `FloatingTechIcons`, `HeroParticles`, triangle/square SVGs, purple theme CSS | **Remove** (broken / off-brand) |
| `src/icons.zip`, `public/placeholder.svg`, unused `NavLink.tsx` | **Remove** |
| Tech logos PNG (`js`, `python`, `nodejs`, `wordpress`, `linux`, `html`) | **Replace** with an accessible text-based technology stack (no third-party logo files to maintain) |
| `wlogo.png` | **Improve** — generate optimised light & dark variants |

### 9. Contact form decision

There is no backend in the repository, and building one is out of scope ("do not rebuild backend systems"). The form will therefore:

1. **If `VITE_CONTACT_ENDPOINT` is configured** (e.g. Formspree, Web3Forms, Basin or an Atherin API) → `POST` JSON to it and show success **only on a 2xx response**, a real error otherwise.
2. **Otherwise** → hand the composed message off to the user's own email client (`mailto:support@atherin.cc`) or WhatsApp (`wa.me`) with the message prefilled, and say so honestly ("Your email app will open…"). No fake "Message sent" toast.

### 10. Missing business information (not fabricated)

- **Portfolio / projects** — none exist in the repo. The portfolio is built as a data-driven component (`src/data/projects.ts`); until genuine projects are added, the page presents Atherin's capabilities and invites visitors to request case studies.
- **Testimonials** — none verified.
- **Team members, founding year, client counts, social media URLs, legal pages** — not available; not invented. Social icons render only once real URLs are added in `src/data/site.ts`.
- **Logo in the new palette** — current mark is purple/magenta; recommended brand update listed in the implementation report.

---

### 11. Recommended design architecture

### Visual language
- **Light-first** canvas (`#F5F5F2` paper, white surfaces), **charcoal** ink (`#0B0B0D`), **silver** neutrals, **deep orange** accent (`#F0561D`, text-safe `#C2410C`).
- Space-inspired **dark "orbit" sections** used sparingly (process, final CTA, footer) for contrast and storytelling.
- Editorial typography: **Inter Tight** (display, tight tracking), **Inter** (body), **JetBrains Mono** (data labels / coordinates — the "data-inspired" layer from the space reference).
- Motifs: thin orbit rings, coordinate labels (`01 / SERVICES`), hairline grids, an eclipse-lit sphere, floating UI panels. Glass used only on hero panels and the header.

### Tokens
CSS variables in `index.css` (HSL, shadcn-compatible) + Tailwind extensions: `ink`, `paper`, `silver`, `ember` (accent) scales, `shadow-soft / shadow-lift`, radii `xl / 2xl / 3xl`, `container-site`.

### Proposed page structure

| Route | Content |
| --- | --- |
| `/` | Hero → Brand intro → Services overview → Why Atherin → Work/capabilities → Tech stack → Process (dark) → FAQ → CTA (dark) |
| `/services` | Development / Infrastructure / Business Solutions, each service with its own detailed block + anchor |
| `/portfolio` | Data-driven project grid with categories; honest empty state |
| `/pricing` | Existing hosting plans (preserved) + domain/hosting info, Client Area links |
| `/about` | Intro, mission, vision, values, how we work |
| `/contact` | Working inquiry form, email, WhatsApp, address |
| `*` | Branded 404 |

Old in-page anchors (`/#services`, `/#pricing`, `/#faq`, `/#contact`) keep working: the home page retains `id`s for services, FAQ and contact, and pricing/contact also have their own routes.

### Component reuse strategy

```
src/components/
  layout/   SiteLayout, Header (+ mobile nav), Footer, ScrollToTop
  ui/       shadcn primitives (restyled via tokens) + Button variants
  brand/    Logo
  common/   SectionHeading, Reveal, CTASection, ServiceCard, ProjectCard,
            TechBadge, FAQList, ContactForm, PageHero, Seo
  home/     HeroVisual + home-only sections
src/data/   site.ts, services.ts, plans.ts, faqs.ts, projects.ts, tech.ts,
            testimonials.ts (empty → section hidden)
src/hooks/  useReveal, useReducedMotion, usePageMeta
```

All copy and business data move into `src/data/*` so content can be edited without touching layout code.

### 12. Implementation roadmap

1. Design tokens, fonts, Tailwind theme, base styles, reduced-motion handling.
2. Brand assets: optimised light/dark logo, favicon, OG image.
3. Layout: SiteLayout, Header with accessible mobile nav, Footer, routing with lazy-loaded pages, scroll restoration, per-page SEO.
4. Shared components: SectionHeading, Reveal, cards, badges, FAQ, CTA, ContactForm (real submission).
5. Home page with new hero visual.
6. Services, Portfolio, Pricing, About, Contact, 404 pages.
7. Cleanup of broken/unused assets; lint fixes.
8. QA: production build, lint, type-check, Playwright pass over every route at desktop/tablet/mobile (console errors, overflow, broken images, metadata), form behaviour.
9. `docs/ATHERIN_UI_IMPLEMENTATION_REPORT.md`.
