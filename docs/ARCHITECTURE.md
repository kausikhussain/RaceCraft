# System Architecture (`docs/ARCHITECTURE.md`)

**Framework:** Next.js `16.5.1` (App Router, Turbopack) · React `19.3.1` · TypeScript (`strict: true`) · Plain CSS Design Tokens (`src/styles/tokens.css`).

---

## 1. Directory Topology

| Layer | Directory / File | Responsibility |
| --- | --- | --- |
| **App Router** | `src/app/page.tsx` | Primary walk-in showroom (`/`) coordinating Preloader, Showroom, Exhibition Corridor, Category Blades, Engineering, Racing Archives, Trade, and Footer. |
| **India Catalogue** | `src/app/models/page.tsx`, `src/app/models/[slug]/page.tsx` | Search/segment filter catalog (`8` photographed models + `7` spec-only reference rows) and SSG model dossiers with `1.35×` pointer zoom, lightbox, and `Recently Inspected` pills. |
| **Editorial Archives** | `src/app/archives/page.tsx`, `src/app/archives/[slug]/page.tsx` | Magazine index + `6` statically generated stories connecting Wikimedia Commons / VRTS photography to India showroom bikes. |
| **Tools & Hubs** | `src/app/compare/page.tsx`, `pricing/page.tsx`, `dealers/page.tsx`, `ownership/page.tsx`, `experiences/page.tsx`, `legal/page.tsx` | Multi-model comparison matrix (`Not published` honest labeling), Ex-Showroom Delhi reference pricing, official KTM India routing, ownership guides, and `27`-asset open-license disclosure table. |
| **API Boundary** | `src/app/api/enquiries/route.ts` | Zod-validated `POST` endpoint enforcing `companyWebsite` honeypot rejection (`400 SPAM_REJECTED`), fixed-window IP rate limiting (`12` req / `60s`, `429 RATE_LIMITED`), webhook/Resend delivery, and explicit HTTP `503 SERVICE_UNCONFIGURED` when unconfigured. |
| **Central Data & Guard** | `src/data/bikes.ts`, `src/data/assetManifest.ts`, `src/data/siteConfig.ts`, `src/lib/formatInr.ts`, `scripts/check-catalog.mjs` | Single source of truth for India specifications, `en-IN` INR formatting, `27` authenticated media files in `public/media/`, and pre-build integrity check. |
| **State & Scroll** | `src/state/showroomStore.ts`, `src/lib/scrollDirector.ts` | External store (`useSyncExternalStore`) persisting garage cart and inspected bikes (`localStorage`), paired with Lenis + GSAP `ScrollTrigger` unified clock. |
| **3D WebGL Layer** | `src/three/ShowroomEngine.ts`, `src/three/GalleryEngine.ts`, `src/three/lightingLooks.ts` | Three.js architectural plinth hall (framed field photos & VRTS studio cutouts, overhead light baffles, drifting ambient dust motes, portrait bottom dock) and 4-chapter exhibition corridor with keyboard navigation and `pagehide` resource disposal. |

---

## 2. Continuous Clock & Sleeping Rules

- Desktop smooth scrolling (`Lenis`) steps inside `gsap.ticker` alongside `ScrollTrigger.update()` ([`src/lib/scrollDirector.ts`](../src/lib/scrollDirector.ts)).
- Touch devices retain native browser scroll momentum without intercepting swipe gestures.
- `prefers-reduced-motion: reduce` bypasses smooth-scroll interpolation, particle loops, and entrance delays cleanly.
- `IntersectionObserver` section monitors halt WebGL rendering and carousel auto-advance outside viewport bounds, while `pagehide` disposes Three.js textures, geometries, and materials on navigation teardown.
