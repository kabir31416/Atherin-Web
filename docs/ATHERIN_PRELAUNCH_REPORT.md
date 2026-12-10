# Atherin — Pre-launch report

**Official launch:** 1 January 2027 · **Report date:** 10 December 2026 · **Branch:** `claude/youthful-einstein-cp4ti7`

This round polishes the existing dark design system. It does not rebuild it. The round:

- replaces the footer with a premium brand footer,
- adds a dedicated `/team` page and the Privacy and Terms pages the footer links to,
- prepares the site for launch.

No design tokens were replaced. No new runtime dependencies were added.

---

## 1. Visual audit and polish

The audit covered the homepage, About page, Team, footer and navigation, using screenshots at 1440, 1024, 820 and 375 px.

| Area | Finding | Action |
| --- | --- | --- |
| Home hero, services, process, FAQ, CTA | Consistent with the token system: night surfaces, mist text, flare accent, aura gradients. Hero spacing is correct; the tight spacing seen in an early full-page screenshot was a scroll/parallax capture artifact. | No change needed. |
| 3D hero | three.js r187 logged a deprecation warning: `iridescenceThicknessRange` replaced. | `src/three/scene.ts` now uses `iridescenceThicknessMinimum` and `iridescenceThicknessMaximum`. The console is now clean apart from headless GPU driver notices. |
| Footer | Functional, but visually plain and without legal links. | Redesigned (see §2). |
| Navigation | "Our Team" was missing. | Added to `navLinks`: desktop header and mobile menu. Verified no overflow at 1024 px. |
| About | No route to the people behind the company. | Added a "Meet the minds behind Atherin" band that links to `/team`. |
| Accessibility | — | axe (WCAG 2 A/AA plus best practice) reports **0 violations** on all site routes at 1280 and 390 px, and inside the open profile dialog. |

## 2. Footer redesign (`src/components/layout/Footer.tsx`)

> The screenshot attached to the brief showed a team page, not the Programming Hero footer. The footer was therefore built from the written specification: an oversized outlined wordmark, the logo in a rounded tile, a violet glow over the brand area, and a fine grid.

### Brand stage

- Uses the **existing logo mark** (`public/favicon.png`, the violet "a." tile) in a rounded container with a violet halo.
- Beside it is an oversized outlined **ATHERIN** wordmark: transparent fill and 1.5–2 px stroke, plus a slow violet/orange light sweep.
- The wordmark is sized fluidly so it always fills the row beside the logo, from 375 px up to the 1320 px container.
- No replacement logo was created.

### Atmosphere

- Fine grid, masked toward the bottom.
- A breathing violet radial glow concentrated over the brand stage (`.footer-glow`, 14 s).
- A drifting pink orb and a violet-to-orange top hairline.

### Columns

1. **Contact:** email (`mailto:`), phone (`tel:`) and address, all from `src/data/site.ts`. Below them, a **"Let's talk."** inquiry card with *Start a Project* (`/contact`) and *WhatsApp* buttons.
2. **Company:** About Atherin, Our Team, Portfolio, Pricing, Contact. **Careers is omitted** because the site has no careers page.
3. **Services:** Web Development, App Development, Custom Software, WordPress Development, Domain & Hosting, Business Automation. Each links to an existing `/services#…` anchor; all anchors are verified.
4. **Social & Resources:** social icons render only for profiles that have a URL in `site.socials`. All are currently empty, so the column is titled "Resources" and lists Developer Lab, Client Area and Hosting FAQ.

### Bottom bar

- Dynamic `© {year} Atherin`.
- **Privacy Policy** (`/privacy`) and **Terms & Conditions** (`/terms`).
- **Back to top** button: smooth scroll, instant under reduced motion; moves focus back to `<main>`.

### Responsive and motion

- Mobile: the brand stage stacks and centres; Company and Services sit side by side; Contact and Resources span the full width.
- Links slide in an arrow on hover and focus.
- Every animation stops under `prefers-reduced-motion`.

## 3. Team page (`/team`)

| Piece | File | Notes |
| --- | --- | --- |
| Data (single source) | `src/data/team.ts` | Name, role, intro, bio paragraphs, expertise, image paths (`src` 800 px plus `srcSm` 480 px, alt, object-position), socials and accent per member. `teamIsPlaceholder` toggles the on-page notice. |
| Hero | `src/components/team/TeamHero.tsx` | "The *Minds* Behind Atherin." with masked line reveal. Right side: a portrait constellation of four organic frames (arch, circle, rounded rectangle, pill) linked by flowing dashed lines and glowing junctions, each at its own parallax depth, plus the existing 3D core, rising particles, network map and aura orbs. Below: a slow marquee with the alternative line "Different minds · One vision · …". |
| Showcase | `TeamShowcase.tsx` and `TeamCard.tsx` | Asymmetric editorial spread on a 12-column grid. Each slot has its own position, stagger offset, frame shape and proportion (arch, leaf, landscape, cut corner), and parallax depth. Staggered reveal on entry. |
| Card interaction | `TeamCard.tsx` and `src/index.css` (`.team-*`) | Hover or focus: monochrome portrait turns to colour with a slow zoom, a rotating gradient border, accent light behind the card, card lift, the arrow rotates, and expertise tags slide up over the image. **Touch devices** show the portraits in colour and the tags below the card permanently, so nothing depends on hover. The whole card is one button that opens the profile. |
| Profile | `TeamProfileDialog.tsx` | Reusable Radix dialog: large portrait, name, role, biography, skills, social links (only those with URLs), Previous/Next buttons and ←/→ keys. Bottom sheet on mobile, centred panel on desktop. Focus moves to Close on open and returns to the card on close. No per-member routes were added. |
| Philosophy | `TeamPhilosophy.tsx` | "Built by *curious* minds." with a scroll-scrubbed statement. A diagram of Design, Engineering and Problem-solving as nodes, with flowing packets around the 3D core, plus three explanation cards. No statistics or achievements. |
| Closing CTA | `Team.tsx` | "Want to build something *great* together?" with **Start a Project** linking to `/contact`. Reuses `CTASection`, which gained an optional `ctaLabel` prop. |

## 4. Placeholder assets and content to replace before launch

> ⚠️ **The six team members are demo placeholders.** They are not real Atherin employees. While `teamIsPlaceholder` is `true`, the page and each profile say so.

| Item | Where | How to replace |
| --- | --- | --- |
| Six names, roles, intros, bios and expertise lists | `src/data/team.ts` | Edit each entry. Add or remove entries freely; the layout reuses its six slots. |
| Six portraits | `public/team/member-0N.webp` (800×1000) and `member-0N-sm.webp` (480×600) | Replace with real photos at the same 4:5 ratio, keeping the file names or updating `image.src` / `image.srcSm`. Adjust `image.position` if a face sits off-centre. |
| Member social links | `src/data/team.ts` → `socials[].href` | Empty links are hidden. Fill in real URLs only. |
| Placeholder notice | `teamIsPlaceholder` in `src/data/team.ts` | Set it to `false` once all profiles are real. |
| Company social profiles | `src/data/site.ts` → `socials` | All are currently empty, so the footer shows none. Add real Facebook, LinkedIn, GitHub and Instagram URLs to make them appear. |
| Portfolio projects, testimonials | `src/data/projects.ts`, `src/data/testimonials.ts` | Both are empty, so their sections stay hidden. Add genuine entries only. |
| Privacy Policy, Terms | `src/pages/Privacy.tsx`, `src/pages/Terms.tsx` | Written to match what the site actually does (no trackers; Google Fonts; the contact form hand-off; how the Developer Lab handles data; local storage). **Have both reviewed by a legal adviser** and update them whenever data handling changes. |

**Demo portrait credits.** These are Unsplash photos used under the Unsplash License, for temporary use. Members 01–06 come from these Unsplash photo IDs:

1. `1560250097-0b93528c311a`
2. `1506794778202-cad84cf45f1d`
3. `1534528741775-53994a69daeb`
4. `1557862921-37829c790f19`
5. `1531123897727-8f129e1688ce`
6. `1507003211169-0a1dd7228f2d`

They were cropped to 4:5 and converted to WebP at 7–78 KB each.

## 5. Routes

| Route | Status |
| --- | --- |
| `/`, `/services`, `/portfolio`, `/pricing`, `/about`, `/contact` | Unchanged |
| `/tools`, `/tools/:slug` | Developer Lab, unchanged |
| **`/team`** | New: lazy-loaded, in the header, mobile menu, footer, About band and sitemap |
| **`/privacy`**, **`/terms`** | New: lazy-loaded, linked from the footer bottom bar, in the sitemap |
| `*` | Branded 404, `noindex` |

## 6. SEO

- Every new page sets its title, description, canonical URL, Open Graph and Twitter tags, and `robots` through `usePageMeta`.
- Each page has exactly one `<h1>`.
- `public/sitemap.xml` now lists 38 URLs: 9 site pages, `/tools` and 28 tools. It validates with `xmllint`. `robots.txt` points to it.
- Structured data (`Organization` JSON-LD in `index.html`) is unchanged and uses only verified contact details.
- Images: portraits lazy-load with `srcset` (480 w and 800 w), explicit width and height, and descriptive alt text. Decorative images use `alt=""`.

## 7. Responsive and launch checks

The launch crawl (`launch-check`, Playwright against the production build) visits 12 routes at 1440, 1024, 820 and 375 px. For each it checks:

- horizontal overflow
- broken images and images missing `alt`
- console errors, page errors and HTTP 4xx/5xx responses
- the `<h1>` count

It then opens every internal link found and checks that the route isn't a 404 and that any `#anchor` exists.

**Result:** 0 problems. There is no overflow at any width, no broken or alt-less images, and no console errors or failed requests (Lab API calls excluded). Every route has one `<h1>` and the correct canonical URL. All **68 internal links and anchors** resolve. A reduced-motion check confirmed that particles, flowing links, the footer glow, the wordmark sweep and the SMIL packets are all disabled.

## 8. Build and test results

| Check | Result |
| --- | --- |
| `npx tsc --noEmit -p tsconfig.app.json` | Clean |
| `npm run build` | Succeeds. Main JS ≈ 314 KB (101 KB gzip); `Team` chunk 54 KB (18 KB gzip, lazy, including the dialog); Privacy 4.7 KB; Terms 3.4 KB; CSS 133 KB (23.5 KB gzip). |
| `npm test` (Vitest) | 71/71 pass |
| `npx eslint .` | 0 errors (7 pre-existing shadcn fast-refresh warnings) |
| axe-core, 10 routes × 2 widths, plus the open dialog | 0 violations |
| Launch crawl (§7) | 0 problems: 12 routes × 4 widths and 68 internal links |

## 9. Remaining launch tasks

1. Replace the six placeholder team profiles and portraits, then set `teamIsPlaceholder = false`.
2. Add the real company social profile URLs in `src/data/site.ts`.
3. Have the Privacy Policy and Terms reviewed by a legal adviser.
4. Deploy the Developer Lab API (`npm run lab:start` behind the web server, see `docs/ATHERIN_DEVELOPER_LAB.md`). Without it, the Lab's domain tools show "API unavailable"; the browser tools still work.
5. Optional: set `VITE_CONTACT_ENDPOINT` so enquiries post directly. Without it, the form hands off to email or WhatsApp.
6. Add genuine portfolio projects and testimonials when available.
7. On the production host: serve `index.html` for unknown paths (SPA fallback), enable HTTPS and compression, and run a final Lighthouse pass on the live domain.
