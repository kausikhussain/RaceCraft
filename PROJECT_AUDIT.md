# RaceCraft (KTM Bikeville) — Complete Pre-Release Project Audit

**Audit Date:** 2026-12-18  
**Target Repository:** [`kausikhussain/RaceCraft`](https://github.com/kausikhussain/RaceCraft) (`main`)  
**Application Experience:** KTM Bikeville Showroom (`src/` Next.js App Router codebase)

---

## 1. Repository Contents & Architecture Inventory

RaceCraft is built cleanly on the **Next.js `16.5.1` App Router** (`React 19.3.1`, TypeScript `strict: true`, Plain CSS with centralized design tokens) combined with direct **Three.js `0.187.0`** WebGL stages, **GSAP `3.15.1` ScrollTrigger**, **Lenis `1.3.30`**, **Saira Variable Typography** (`@fontsource-variable/saira`), and **Zod `4.6.7`** validation.

### Entry Points & Compiled Routes (`28` total static/SSG/dynamic build outputs)
- **Primary Showroom (`src/app/page.tsx` -> `ShowroomApp`):** Interactive walk-in journey comprising `Preloader`, floating pill `Header` + mobile drawer (`ShowroomChrome`), `HeroSection`, `ShowroomSection`, `GallerySection`, `OffersBand`, `TypesSection`, `EngineeringSection`, `RiderBlogsSection`, `ReelViewer`, `TradeSection`, `FooterSection`, `CartDrawer`, and `EnquiryModal`.
- **Photographed Catalogue (`src/app/models/page.tsx` -> `CatalogBrowser`):** Interactive search, segment filter (`Naked`, `Supersport`, `Adventure`, `Enduro`), availability tier filter, price sort, persistent comparison selection (`compareSlugs`), `Recently Inspected` pills (`recentBikeIds`), and a 7-row `ADDITIONAL_KTM_INDIA_SPECS` directory separating spec-only India models cleanly from the 8 photographed models.
- **Model Detail Dossiers (`src/app/models/[slug]/page.tsx` × 8 SSG routes):** High-res photo viewer with variant selector, pointer-follow macro zoom pan (`1.35×` toggle), full-viewport lightbox (`Escape` dismissal), attribution source links, India OEM colourway tags, `"Not published"` safe spec tables, and persistent cart actions.
- **Side-by-Side Comparator (`src/app/compare/page.tsx` -> `CompareView`):** Dynamic 2-to-3 motorcycle specification matrix synced via URL search parameters and `localStorage`, specification group filter buttons (`All Specifications`, `Market & Electronics`, `Engine & Gearbox`, `Chassis, Weight & Brakes`), and differences-only toggle.
- **Editorial Racing & R&D Archives (`src/app/archives/page.tsx` & `src/app/archives/[slug]/page.tsx` × 6 SSG routes):** Long-form factual dispatches grounded in Creative Commons / KTM AG VRTS archival photography (`Red Bull KTM RC16`, `Mattighofen R&D Center`, `French Enduro Championship #310`, `Goodwood FMX 2025`, `KTM RC 8C`, `Catalunya Moto3`) linked to India platforms.
- **Supporting Informational Routes:** `/pricing`, `/dealers`, `/ownership`, `/experiences`, `/legal` (rendered disclosure + 27-asset open-license ledger), `/robots.txt`, and `/sitemap.xml`.
- **Server API Boundary (`src/app/api/enquiries/route.ts`):** `POST` endpoint executing Zod schema validation, honeypot check (`companyWebsite`), IP rate limiting (`12` requests per 60s), and forwarding via webhook (`ENQUIRY_WEBHOOK_URL`) or Resend email (`RESEND_API_KEY`).

---

## 2. Three.js WebGL & Motion Architecture

| Module | File Path | Actual Implementation Details |
|---|---|---|
| **Architectural Plinth Showroom** | [`src/three/ShowroomEngine.ts`](src/three/ShowroomEngine.ts) | Displays 5 flagship machines on dark concrete/steel plinths using verified photography (`RC 390`, `390 Duke`, `390 Adventure R`) and frameless transparent studio cutouts (`350 EXC-F`, `1290 Super Adventure S`), overhead ceiling softbox baffles, subtle drifting dust motes (`Points`), titanium hover accents, portrait `< 768px` bottom selector dock, and `pendingTexCallbacks` aspect-scaling guard. |
| **Architectural Exhibition Corridor** | [`src/three/GalleryEngine.ts`](src/three/GalleryEngine.ts) | Spring-damped 4-chapter tunnel (`Mattighofen`, `Factory Racing`, `Enduro & Rally`, `India Models`) with glowing wall murals oriented toward the lens, crisp `CanvasTexture` bottom placards, amber floor edge guides, bottom walk-progress hairline bar, keyboard `ArrowLeft`/`ArrowRight` stepping, and click-to-inspect bike pedestals. |
| **Studio Lighting Looks** | [`src/three/lightingLooks.ts`](src/three/lightingLooks.ts) | Drives the 2 real exhibition ambient looks (`Museum Softbox`, `Amber Showroom Accent`) without faking OEM paint colours via shader filters. |
| **Unified Scroll Clock** | [`src/lib/scrollDirector.ts`](src/lib/scrollDirector.ts) | Drives desktop Lenis inside `gsap.ticker` alongside `ScrollTrigger`, retains native touch scrolling on mobile, respects `prefers-reduced-motion`, and gates sleeping sections via `IntersectionObserver` + `pagehide` GPU cleanup. |

---

## 3. Working Features vs. Configuration-Dependent Boundaries

### Fully Functional Out-of-the-Box
- Full multi-section homepage walkthrough with non-blocking preloader (`2.8s` cap) and accessible mobile navigation sheet.
- Interactive 3D showroom inspection, drag-to-tilt, scroll-wheel zoom, ambient light toggle, and verified photo variant switching.
- Persistent `localStorage` Garage Basket (`ktm_bikeville_india_cart_v2`), `Recently Inspected`, and `compareSlugs` (`ktm_bikeville_prefs_v1`).
- WebGL-disabled progressive HTML fallback (`5` clickable fallback bike cards in `.ktm-showroom-fallback`).
- Full `/models`, `/models/[slug]`, `/compare`, `/archives`, `/archives/[slug]`, `/pricing`, `/legal`, `/dealers`, `/ownership`, `/experiences` navigation and `check:catalog` CI integrity verification.

### Requires Owner Configuration / Future Scope
- **Enquiry Delivery Backend (`/api/enquiries`):** Zod validation (`400`) and rate limiting (`429`) execute natively; actual lead dispatch requires configuring either `ENQUIRY_WEBHOOK_URL` or `RESEND_API_KEY` + `ENQUIRY_FROM_EMAIL` / `ENQUIRY_TO_EMAIL` in `.env.local` (documented in [`.env.example`](.env.example) and [`docs/OWNER_ACTIONS.md`](docs/OWNER_ACTIONS.md)). Without those environment variables, `/api/enquiries` returns HTTP `503 SERVICE_UNCONFIGURED` and surfaces an honest notice in `EnquiryModal`.
- **Photographic Coverage for Remaining 7 Active Trims:** Authentic open-license photography is verified for `8` core models; the additional `7` India trims appear cleanly as spec-reference rows rather than reusing duplicate images.
- **Commercial OEM 3D CAD / Live Dealer APIs:** Zero fake procedural 3D meshes are included; commercial `ex-showroom` pricing is reference data dated `2026-12-18` alongside outbound `ktm.com/en-in` links.

---

## 4. Dependencies & Environment Prerequisites

- **Runtime:** Node.js LTS (`>= 20`), npm, Git.
- **Core Packages (`package.json`):** `next` (`16.5.1`), `react` (`19.3.1`), `react-dom` (`19.3.1`), `three` (`0.187.0`), `gsap` (`3.15.1`), `lenis` (`1.3.30`), `lucide` (`1.93.0`), `zod` (`4.6.7`), `@fontsource-variable/saira`, `@fontsource/saira`, `@fontsource/saira-condensed`, `@fontsource/anton`.
- **Dev & Test Packages:** `@playwright/test` (`1.66.0`), `@axe-core/playwright` (`4.14.1`), `typescript` (`7.1.2`), `@types/three`, `@types/node`.
- **How to Run Locally:**
  1. `npm install`
  2. Copy `.env.example` to `.env.local` (`NEXT_PUBLIC_SITE_URL=http://localhost:3000`)
  3. `npm run check:catalog && npm run typecheck && npm run build && npm run start` (or `npm run dev` during active editing).

---

## 5. GitHub Release Hygiene Applied

- Added production [`.gitignore`](.gitignore) excluding `node_modules/`, `.next/`, `.env*` secrets, temporary `.playwright-qa/` / `test-results/` dumps, OS junk, and leftover pre-refactor root vanilla prototype files while cleanly tracking `public/media/` (`27` files, `14.5 MB`) and `public/fonts/`.
- Consolidated verified high-DPI WebP showcase captures inside [`docs/screenshots/`](docs/screenshots/) (`16` images, `2.00 MB` total) and centralized all 27 media/font/package citations in [`docs/ASSET_CREDITS.md`](docs/ASSET_CREDITS.md).
- Confirmed zero `.env` or secret token files exist inside the repository working tree.
