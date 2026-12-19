# Visual QA Report — Before vs. After Production Transformation & Evolution

**Inspection Date:** 2026-12-18  
**Artifact Directory:** `.playwright-qa/` (`36` freshly generated screenshots across Chromium Desktop `1440×900`, Chromium Mobile `390×844`, and WebKit Desktop `1440×900` during final verified run `task-2285` on the `28/28`-route production build).

---

## 1. Visual Defects Identified & Fixed Across Verification Passes

Every screenshot captured by Playwright was opened and visually audited:

| # | Defect Observed in Browser Captures | Root Cause Fixed | Final Verified Visual State |
|---|---|---|---|
| 1 | **Original Prototype Synthetic Artifacts**: Low-poly orange/blue geometric bikes (`ShowroomSection`, `GallerySection`, `EngineeringSection`), cartoon SVGs (`TypesSection`, `FooterSection`), stark white gallery stripes, and geometric fake rider blog cards. | Permanently deleted `public/models/*.glb`, `bikeBuilder.ts`, `BikeMiniPreview.ts`, `EngineeringEngine.ts`, and `BikeSilhouetteSvg`. Rebuilt scenes around VRTS-confirmed KTM AG cutouts and Wikimedia Commons CC photographs. | Real photography & studio cutouts across every section (`02-showroom.png`, `04-exhibition.png`, `05-categories.png`, `06-engineering.png`, `07-archives.png`, `10-footer.png`). |
| 2 | **1×1 Squished Showroom Planes & Stray Border Boxes**: In initial transformed build (`02-showroom.png`), async duplicate texture loads bypassed aspect scaling and wireframe borders appeared behind studio cutouts (`350 EXC-F`, `1290 ADV`). | Added `pendingTexCallbacks` fan-out in `ShowroomEngine.getPhotoTexture()` plus initial `!leadVariant.isCutout` backing/border gating. | `chromium-desktop-02-showroom.png` and `webkit-desktop-02-showroom.png` render crisp widescreen framing alongside frameless studio cutouts, titanium bezels, overhead ceiling light baffles, and subtle dust motes. |
| 3 | **Mobile Showroom Badge Collision & Ceiling Stripe Lines**: In portrait mobile (`390×844`), 3D-projected price badges overlapped adjacent rear/front bikes and ceiling baffles crossed header text at `fov: 45`. | Docked `.ktm-showroom-labels-layer` cleanly at the bottom (`max-width: 767px`) skipping floating transforms in `ShowroomSection.tsx`, raised ceiling baffles (`y: 5.45`, `opacity: 0.2`), and calibrated portrait look height (`lookY: 0.28`). | `chromium-mobile-02-showroom.png` renders all 5 separated showroom plinths clearly in mid-frame above a centered 3+2 mobile selector dock with zero badge collisions or stripe artifacts. |
| 4 | **Exhibition Corridor Murals, Floor Glare & Progress Feedback**: Early gallery renders had dark murals facing away from camera and bright left floor reflections; evolution pass added placard titles and progress feedback. | Oriented murals `±(Math.PI - 1.12)`, added sharp `makeMuralPlacardTex` titles, matte basalt roughness (`0.78`), amber floor edge guides, bottom hairline walk indicator, and keyboard `ArrowLeft`/`ArrowRight` chapter stepping. | `chromium-desktop-04-exhibition.png` & `chromium-mobile-04-exhibition.png` show legible glowing wall murals with bottom placards, floor guides, and aligned motorcycle plinths. |
| 5 | **Literal `&nearr;` Entity & Subpage Editorial Clarity**: Subpages previously showed entity text or mid-reveal `<h1>` opacity, and `/archives` existed only as a homepage modal. | Converted entities to `↗`, added `immediate` subpage `<h1>` paint, launched `/archives` + 6 SSG `/archives/[slug]` magazine articles, pointer-follow `1.45×` macro zoom pan, `Recently Inspected` pills, and `/compare` spec group tabs. | `12-detail-rc390.png`, `13-compare.png`, `16-archives.png`, and `17-article.png` render complete editorial typography and crisp interactive tools cleanly on paint. |
| 6 | **OffersBand -> `#types` Margin Seam**: Slanted `OffersBand` `margin-bottom: -24px` slightly overlapped `#types` top blade spacing at anchor scroll. | Tightened `.ktm-offers-band` `margin-bottom` (`-10px` desktop / `-8px` mobile) alongside generous `.ktm-door-inner` top padding. | `chromium-desktop-05-categories.png` and `chromium-mobile-05-categories.png` frame active doors and model lists cleanly without visual cramping. |

---

## 2. Final Verified Screenshot Index (`task-2285`)

- `chromium-desktop-01-hero.png` / `chromium-mobile-01-hero.png` — Dusk showroom concept exterior, crisp Saira headlines, CTAs, separated KPI counters.
- `chromium-desktop-02-showroom.png` / `webkit-desktop-02-showroom.png` / `chromium-mobile-02-showroom.png` — Architectural basalt bay plinths, ceiling baffles, clean studio cutouts (`350 EXC-F`, `1290 ADV`), and zero-overlap mobile selector dock.
- `chromium-desktop-03-inspector.png` / `webkit-desktop-03-inspector.png` — `KTM RC 390` product inspector with verified variant switching, lighting presets, published India colours, specs, and garage controls.
- `chromium-desktop-04-exhibition.png` / `chromium-mobile-04-exhibition.png` — Architectural exhibition pavilion with legible mural placards, amber floor edge lighting, hairline walk progress, and plinth inspection triggers.
- `chromium-desktop-05-categories.png` / `chromium-mobile-05-categories.png` — Skewed desktop category blades / mobile accordions backed by real model photography.
- `chromium-desktop-06-engineering.png` / `chromium-mobile-06-engineering.png` — `ENGINEERED IN MATTIGHOFEN` 4-pillar technical dossier with VRTS cutout.
- `chromium-desktop-07-archives.png` / `08-archive-viewer.png` — 6-card heritage archive carousel & lightbox viewer linking directly to long-form `/archives/[slug]` stories.
- `chromium-desktop-09-trade.png` — Diagonal split exchange showcase with real Duke and Adventure photography.
- `chromium-desktop-10-footer.png` — Orange industrial header plate with hex bolts and `350-exc-f-studio.png` cutout flush on the road strip.
- `chromium-desktop-11-models.png`, `12-detail-rc390.png`, `13-compare.png`, `14-pricing.png`, `15-legal.png`, `16-archives.png`, `17-article.png` — Photographed catalog (`Recently Inspected` + compare pills), macro zoom pan detail page, categorized `/compare` table, transparent Ex-Showroom pricing guide, 27-asset open-license table, and editorial magazine pages.
