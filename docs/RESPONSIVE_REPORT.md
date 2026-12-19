# Responsive Quality Report

**Audit Date:** 2026-12-18  
**Automated Overflow Verification (`task-2285`):** `0` failures across all `6` viewports × `6` primary routes (`scrollWidth - innerWidth <= 2px`).

---

## 1. Verified Viewport Matrix (`chromium-desktop` Playwright Matrix)

| Viewport Dimensions | Form Factor Covered | Routes Tested for Horizontal Overflow (`<= 2px`) | Result |
|---|---|---|---|
| `320×568` | Small portrait phone | `/`, `/models`, `/compare`, `/pricing`, `/archives`, `/legal` | **PASS (`<= 2px`)** |
| `390×844` | Modern portrait phone | `/`, `/models`, `/compare`, `/pricing`, `/archives`, `/legal` | **PASS (`<= 2px`)** |
| `667×375` | Landscape mobile phone | `/`, `/models`, `/compare`, `/pricing`, `/archives`, `/legal` | **PASS (`<= 2px`)** |
| `768×1024` | Portrait tablet | `/`, `/models`, `/compare`, `/pricing`, `/archives`, `/legal` | **PASS (`<= 2px`)** |
| `1280×720` | Low-height laptop | `/`, `/models`, `/compare`, `/pricing`, `/archives`, `/legal` | **PASS (`<= 2px`)** |
| `1920×1080` | Large desktop display | `/`, `/models`, `/compare`, `/pricing`, `/archives`, `/legal` | **PASS (`<= 2px`)** |

Additional end-to-end execution verified across mobile device emulation profiles `chromium-mobile` (`390×844`, Pixel 5, touch enabled) and `webkit-mobile` (`390×844`, iPhone 13, touch enabled).

---

## 2. Purpose-Built Responsive Adaptations Verified

- **Navigation (`Header.tsx` & `Header.css`):** Switches from the floating pill link bar to a solid full-screen mobile navigation sheet with numbered section routes (`01`–`08`), platform links (including `Archives`), inspectable showroom bike chips, focus restoration on close, and scroll locking.
- **3D Showroom Staging & Portrait Selector Dock (`ShowroomEngine.ts`, `ShowroomSection.tsx`, `ShowroomSection.css`):** Adapts `< 768px` viewports from a 5-bay linear arc (`spread = 8.2`) into a `0.6×` scaled staggered 2-row pyramid (`mobileSlots`, `fov: 45`, `camera.y = 2.55`, `lookY = 0.28`), elevates ceiling baffles (`y = 5.45`), and switches projected HTML pills into a centered bottom 3+2 mobile selector dock with `>= 44px` hit targets and zero bike overlap (`chromium-mobile-02-showroom.png`).
- **Category Doors (`TypesSection.css`):** Transitions at `<= 860px` from horizontal skewed blades (`skewX(-6deg)`) into full-width vertical expandable accordion rows (`flex: 0 0 54px` collapsed / `flex: 1 1 auto` expanded) cleanly below the tightened `OffersBand` bottom margin seam (`chromium-mobile-05-categories.png`).
- **Archive Carousel, Lightbox & Editorial Magazine (`RiderBlogsSection.css`, `ReelViewer.css`, `editorialPages.css`):** Tightens carousel arc radius on mobile, wraps `.ktm-reel-bike-card` controls cleanly (`flex-wrap: wrap`), and stacks `/archives` + `/archives/[slug]` editorial grids down to single columns at phone breakpoints.
- **Safari / WebKit Flex Ratio Guard (`CatalogBrowser.css`):** Replaced bare `aspect-ratio` flex sizing on `.ktm-cat-media` with explicit `height: 0; padding-bottom: 62.5%; flex-shrink: 0` positioning so card thumbnails never collapse to `0px` height in WebKit.
- **Subpage Tables (`CatalogBrowser.css`, `CompareView.css`, `legal/page.tsx`):** Wrapped comparison, spec-reference, and attribution tables in `overflow-x: auto` scroll containers for clean mobile horizontal scrolling without breaking layout viewport width.
