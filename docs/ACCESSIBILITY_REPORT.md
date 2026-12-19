# Accessibility Report (WCAG 2.2 AA & Progressive Fallback)

**Audit Date:** 2026-12-18  
**Automated Engine:** `@axe-core/playwright` (`tags: ["wcag2a", "wcag2aa", "wcag22aa"]`) executed during `task-2285`.

---

## 1. Automated WCAG 2.2 AA Scan Results (Zero Serious/Critical Violations)

| Route Scanned (`1440×900`) | Serious / Critical Violations (`task-2285`) |
|---|---|
| `/` (Homepage across all 8 sections) | **`0`** |
| `/models` (Photographed catalog, `Recently Inspected`, & spec directory) | **`0`** |
| `/models/rc-390` (Detail gallery, macro zoom pan, lightbox & spec tables) | **`0`** |
| `/compare` (Multi-model comparison matrix with category filter pills) | **`0`** |
| `/pricing` (City & state ex-showroom guide) | **`0`** |
| `/archives` (Editorial racing & R&D dispatch index) | **`0`** |
| `/archives/rc16-factory-paddock` (Static editorial story article) | **`0`** |
| `/dealers` (Dealer portal hub & enquiry entry) | **`0`** |
| `/legal` (Disclosures & 27-asset attribution table) | **`0`** |

### Accessibility Controls & Defect Remediations Verified
1. **`aria-prohibited-attr` (`wcag412`) on `<Paragraph>`:** Removed invalid `aria-label` from `<p className="ktm-paragraph">` in `src/components/text/Paragraph.tsx` and rendered `<span className="sr-only">{text}</span>` matching `Headline.tsx`.
2. **`aria-required-children` (`wcag131`) on `ModelDetailView.tsx`:** Set `.ktm-detail-thumbs` container role to `role="group"`.
3. **Exhibition Corridor Keyboard Navigation (`GallerySection.tsx`):** Added `ArrowLeft`/`ArrowRight` chapter stepping buttons + keyboard shortcuts on focused navigation controls.

---

## 2. Keyboard, Focus, Screen Reader & Fallback Controls

- **Skip Navigation:** Fixed top `.skip-link` jumps straight to `#main-content` (`tabIndex={-1}`).
- **Closed & Hidden Panel Isolation:** Non-active category door bodies (`TypesSection.tsx`), off-screen mobile nav states (`Header.tsx`), and closed showroom inspector panels (`ShowroomSection.tsx`) apply `inert` and `aria-hidden` to block stray keyboard tabbing.
- **Dialog & Modal Keyboard Discipline:**
  - `ShowroomSection` product inspector (`role="dialog"`, `aria-modal="true"`), `CartDrawer`, `EnquiryModal`, `ReelViewer`, and `ModelDetailView` full-view lightbox support `Escape` dismissal, backdrop click close where appropriate, and focus restoration to triggering elements.
  - `Header` desktop `Bikes` dropdown supports hover timers + keyboard focus/trigger clicks.
- **WebGL Disabled / Failure Fallback (Verified in Isolated Playwright Context):** Overriding `HTMLCanvasElement.prototype.getContext` to return `null` on WebGL triggers `.ktm-showroom-fallback` with 5 accessible HTML bike cards rendering real authentic imagery and opening inspection cleanly.
- **Reduced Motion Support:** Implemented via CSS `@media (prefers-reduced-motion: reduce)` (`Headline.css`, `Paragraph.css`, `globals.css`) and JS store flag (`setEnvironmentFlags({ reducedMotion })`), disabling Lenis smooth-scroll interpolation, showroom ambient dust motion, and entrance delays.
