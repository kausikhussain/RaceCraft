# Testing & Verification Protocol (`TESTING.md`)

## Automated Suites (`tests/e2e.spec.ts`)
Configured via `playwright.config.ts` (`workers: 1`, `retries: 0`) against the compiled Next.js production server (`npm run start -- -H 127.0.0.1 -p 3000`) across four real browser targets:
- `chromium-desktop` (`1440×900`, desktop Chromium with `--no-proxy-server`)
- `chromium-mobile` (`390×844`, Pixel 5 emulation with touch enabled)
- `webkit-desktop` (`1440×900`, Apple WebKit engine)
- `webkit-mobile` (`390×844`, iPhone 13 emulation with touch enabled)

## Test Coverage Matrix
1. **Homepage Walkthrough, Real Media, 3D Pavilion & Persistence**: Preloader dismissal, zero console/page/HTTP errors, verified image loading, Showroom variant & ambient lighting toggle, garage basket `localStorage` persistence, `GallerySection` chapter navigation, `Types` category doors, `Engineering` 4-pillar tabs, `Blogs` carousel + lightbox (`Escape` dismissal), and `Footer` ride-in.
2. **Multi-Page Catalog, Detail Dossier, Editorial Archives, Compare & Legal**: Filter/search (`8` photographed models + `7` additional India spec rows) on `/models`, `/models/rc-390` pointer-follow zoom pan & fullscreen lightbox + `Recently Inspected` pills, `/models/350-exc-f` honest `"Not published"` labels, `/compare` specification group tabs & difference filter, `/archives` (`6` dispatch cards) + `/archives/rc16-factory-paddock`, `/pricing`, `/dealers`, and `/legal` (`27` attribution rows).
3. **API Boundary Validation (`POST /api/enquiries`)**: Rejects invalid input (`HTTP 400`) and surfaces honest `HTTP 503 SERVICE_UNCONFIGURED` in the enquiry UI when external CRM/email keys are unconfigured.
4. **WebGL Fallback, 6-Viewport Overflow Matrix & WCAG 2.2 AA**: Runs on `chromium-desktop` (skipped on non-chromium-desktop targets): isolated WebGL-disabled fallback showing 5 accessible HTML cards, zero overflow (`<= 2px`) across `320×568`, `390×844`, `667×375`, `768×1024`, `1280×720`, `1920×1080` over 6 routes, and `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag22aa`) scans across 9 routes.

## Running Verification Locally (Windows PowerShell)
Clear loopback proxy environment variables if your shell injects an HTTP proxy before targeting `127.0.0.1`:
```powershell
npm run check:catalog
npm run typecheck
npm run build
Remove-Item Env:http_proxy,Env:https_proxy,Env:HTTP_PROXY,HTTPS_PROXY -ErrorAction SilentlyContinue
npx playwright test --reporter=list
```
