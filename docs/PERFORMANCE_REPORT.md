# Performance & Resource Architecture Report

**Audit Date:** 2026-12-18  
*Note: Only directly measured file sizes, build statistics, and implemented runtime controls are reported below. Synthetic Lighthouse scores or unmeasured FPS numbers are intentionally omitted.*

---

## 1. Measured Media Payload & Build Output

- **Public Media Total (`public/media/`):** `27` files (`14.5 MB` cumulative across retained concept visuals, verified bike cutouts/photos, and editorial images).
  - Retained concept visuals (`hero.png`, `showroom.png`): `2,245.7 KB` and `2,309.2 KB`.
  - Studio PNG cutouts & bike photos (`17` files): ranging from `231.5 KB` (`350-exc-f-sixdays.jpg`) to `977.3 KB` (`1290-super-adventure-studio.png`).
  - Editorial archive photos (`8` files): ranging from `93.5 KB` (`goodwood-fmx-2025.jpg`) to `402.9 KB` (`motogp-rc16-paddock.jpg`).
- **Deleted Heavy/Redundant Overhead:** Removed procedural `.glb` meshes in `public/models/` and eliminated runtime procedural geometry generation (`bikeBuilder.ts`, `EngineeringEngine.ts`, `BikeMiniPreview.ts`). `/models/[slug]`, `/archives`, and `/archives/[slug]` render native HTML/CSS imagery without spawning extra WebGL contexts.
- **Next.js App Router SSG Split:** `28/28` routes pre-compiled during `next build` (`○` static + `●` SSG `/models/[slug]` ×8 + `●` SSG `/archives/[slug]` ×6; dynamic `ƒ` reserved strictly for `/api/enquiries` and `/compare` query parameters).

---

## 2. Implemented Runtime & GPU Safeguards

1. **Single Coordinated Scroll & Animation Clock ([`src/lib/scrollDirector.ts`](../src/lib/scrollDirector.ts)):**
   - Desktop smooth scrolling routes through Lenis ticking inside `gsap.ticker`.
   - Touch devices use native browser scroll (`!isTouch` check avoids virtual scroll conflict on phones/tablets).
   - Reduced-motion preference skips smooth-scroll interpolation entirely.
2. **IntersectionObserver Section Sleeping (`data-section-sleep="true"` / `data-asleep`):**
   - `ShowroomEngine.setAsleep()` halts Three.js rendering and dust particle motion outside viewport margins (`rootMargin: "15% 0px 15% 0px"`).
   - `GalleryEngine.setActive()` halts RAF ticks when `#riders` leaves the viewport (`rootMargin: "10% 0px 10% 0px"`).
   - `RiderBlogsSection` pauses its carousel advance RAF when off-screen or while `ReelViewer` is open.
   - `globals.css` pauses descendant CSS animations whenever `data-asleep="true"`.
3. **WebGL Memory & Teardown Protection:**
   - `ShowroomSection.tsx` and `GallerySection.tsx` attach `window.addEventListener("pagehide", ...)` disposal alongside React unmount cleanup (`dispose()` freeing geometries, materials, cached textures, ResizeObservers, and RAF handles), preventing WebKit GPU context contention across page navigations.
4. **Progressive Preloader Timeout Cap (`Preloader.tsx`):**
   - Enforces non-blocking timeout ceilings (`2.8s` max hard cap, `1.15s` standard reveal) so slow media never blocks initial page interactivity.
