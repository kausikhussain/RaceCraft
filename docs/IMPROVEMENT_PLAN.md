# KTM Bikeville — Website Evolution & Refinement Plan

**Date:** 2026-12-18  
**Approach:** Incremental elevation preserving the existing identity (`#0b0b0c` ink, `#151517` coal, `#f7f5f2` warm white, `#ff6600` KTM orange), Saira variable `wdth`/`wght` typography, `ScrollDirector` single ticker, and verified photography catalog — refining weak corners rather than rebuilding.

---

## 1. What Is Already Excellent & Preserved
- **Unified Choreography ([`src/lib/scrollDirector.ts`](../src/lib/scrollDirector.ts)):** Lenis driven inside `gsap.ticker` on desktop, native scrolling on touch devices, reduced-motion respect, and `IntersectionObserver` section sleeping.
- **Saira Variable Display System (`Headline.tsx`, `tokens.css`):** Pointer-driven width axis expansion and wipe reveals with stable word box dimensions and WCAG-clean `<span class="sr-only">` accessibility.
- **Media Integrity ([`src/data/assetManifest.ts`](../src/data/assetManifest.ts), [`src/data/bikes.ts`](../src/data/bikes.ts)):** `27` verified open-license & VRTS-confirmed KTM AG photos/cutouts (`14.5 MB` total), separating the `8` photographed models from `7` spec-only India models without faking tints, specs, or counts.
- **Honest Enquiry & Legal Boundaries (`/api/enquiries`, `/legal`):** Zod schema validation, rate limiting, `HTTP 503 SERVICE_UNCONFIGURED` when owner keys are omitted, and full attribution disclosures.

## 2. Targeted Refinements Executed in This Evolution
1. **3D Showroom & Mobile Bay Clarity ([`src/three/ShowroomEngine.ts`](../src/three/ShowroomEngine.ts), [`src/components/ShowroomSection.css`](../src/components/ShowroomSection.css)):**
   - Replace plain rectangle `LineLoop` borders around non-cutout displays with brushed titanium architectural display bezels and subtle orange bottom plinth light strips.
   - Add subtle slow atmospheric showroom dust particles (`Points`) that automatically pause when asleep or under reduced motion.
   - Rescale portrait mobile bays (`width < 768px`) to cleanly separate all 5 showroom slots so motorcycle frames and price badges never collide horizontally.
2. **Exhibition Pavilion Architecture ([`src/three/GalleryEngine.ts`](../src/three/GalleryEngine.ts), [`src/components/GallerySection.tsx`](../src/components/GallerySection.tsx)):**
   - Render crisp typography wall placards beneath each illuminated wall mural (`MATTIGHOFEN HQ`, `RED BULL RC16`, `ENDURO STAGE #310`, `1190 RC8 R HERITAGE`, etc.), subtle warm amber floor edge guides, continuous walk progress bar in the bottom room dock, and keyboard `ArrowLeft`/`ArrowRight` room stepping.
3. **Editorial Magazine Story Pages (`/archives`, `/archives/[slug]`) & Enriched Dispatches:**
   - Elevate `#blogs` ("Racing & Heritage Archive") beyond a modal-only lightbox by adding a full editorial article magazine index at `/archives` and individual statically generated dispatch pages at `/archives/[slug]`, wired cleanly from [`ReelViewer.tsx`](../src/components/ReelViewer.tsx), [`RiderBlogsSection.tsx`](../src/components/RiderBlogsSection.tsx), and [`sitemap.ts`](../src/app/sitemap.ts) using only verifiable Wikimedia Commons records and KTM technical specs.
4. **High-Value Discovery UX (Recently Viewed & Persistent Comparison + Macro Pan Zoom):**
   - Persist recently inspected motorcycles (`recentBikeIds`) and saved comparison selections (`compareSlugs`) cleanly in `localStorage` inside [`showroomStore.ts`](../src/state/showroomStore.ts), surfacing quick return chips on `/models` and `/models/[slug]` plus URL-synced spec group tabs on `/compare`.
   - Upgrade `/models/[slug]` zoom toggle (`Zoom Detail 1.35×`) to interactive pointer-follow macro panning (`transformOrigin` tracking) for inspecting forks, brakes, and trellis geometry up close.
5. **Transition & Micro-Interaction Polish (`TypesSection.css`, `FooterSection.css`):**
   - Tighten `#types` top clearance so the diagonal `OffersBand` seam never exposes the `PAUSE` pill at scroll snap alignment, and refine road contact shadow + hover/focus feedback.
