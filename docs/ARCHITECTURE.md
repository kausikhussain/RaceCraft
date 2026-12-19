# System Architecture (`ARCHITECTURE.md`)

**Framework:** Next.js `16.5.1` (App Router, Turbopack) · React `19.3.1` · TypeScript (`strict: true`) · Plain CSS Design Tokens (`src/styles/tokens.css`).

---

## 1. Directory Topology

| Layer | Directory / File | Responsibility |
|---|---|---|
| **App Router** | `src/app/page.tsx` | Primary walk-in showroom experience (`/`) across all 8 coordinated sections + cart/enquiry drawers. |
| **India Catalogue** | `src/app/models/page.tsx`, `src/app/models/[slug]/page.tsx` | Search/segment filter catalog (`8` photographed models + `7` additional spec-only India reference listings) + SSG dynamic routes with pointer-follow macro zoom (`1.45×`), fullscreen lightbox, and `Recently Inspected` pills. |
| **Editorial Magazine** | `src/app/archives/page.tsx`, `src/app/archives/[slug]/page.tsx` | Static index + `6` SSG long-form dispatch articles linking Wikimedia Commons event/R&D photography to connected India platforms. |
| **Tools & Hubs** | `src/app/compare/page.tsx`, `pricing/page.tsx`, `dealers/page.tsx`, `ownership/page.tsx`, `experiences/page.tsx`, `legal/page.tsx` | Spec-group filtered comparison (`Not published` honest labeling), city Ex-Showroom guide, official KTM India routing, ownership guides, and 27-asset open-license disclosure table. |
| **API Boundary** | `src/app/api/enquiries/route.ts` | Zod-validated `POST` endpoint with IP rate limiting (`12/60s`), honeypot rejection, webhook/Resend integration, and explicit HTTP `503 SERVICE_UNCONFIGURED` when delivery env vars are omitted. |
| **Central Data & Guard** | `src/data/bikes.ts`, `src/data/assetManifest.ts`, `src/data/siteConfig.ts`, `src/lib/formatInr.ts`, `scripts/check-catalog.mjs` | Single source of truth for verified India specifications, `en-IN` INR currency formatting, `27` authenticated media assets (`14.5 MB`), and pre-build forbidden-mock CI guard. |
| **State & Scroll** | `src/state/showroomStore.ts`, `src/lib/scrollDirector.ts` | External store (`useSyncExternalStore`) managing cart persistence, `recentBikeIds`, and `compareSlugs` (`localStorage`) + Lenis/GSAP ScrollTrigger clock & section sleep governor. |
| **3D WebGL Layer** | `src/three/ShowroomEngine.ts`, `src/three/GalleryEngine.ts`, `src/three/lightingLooks.ts` | Three.js architectural plinth showroom (framed verified photos & frameless VRTS studio cutouts, overhead softbox baffles, slow ambient dust motes, portrait bottom-dock layout) and 4-chapter architectural exhibition pavilion (illuminated wall murals with placards, amber floor rails, keyboard stepping, `pagehide` GPU cleanup). |

## 2. Continuous Clock & Sleeping Rules
- Desktop smooth scroll (`Lenis`) steps inside `gsap.ticker` alongside `ScrollTrigger.update()` (`src/lib/scrollDirector.ts`).
- Touch devices use native browser scroll momentum without intercepting swipe gestures.
- `prefers-reduced-motion: reduce` disables smooth-scroll interpolation, particle animation loops, and entrance delays while preserving immediate visibility.
- `IntersectionObserver` section monitors (`data-section-sleep` / `setAsleep` / `setActive`) halt WebGL rendering and carousel auto-advance when scrolled outside the viewport, and `pagehide` disposes Three.js resources immediately on navigation teardown.
