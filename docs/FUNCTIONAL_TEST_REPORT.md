# Functional Test & Build Verification Report

**Test Date:** 2026-12-18  
**Build Tooling:** Next.js `16.5.1` (Turbopack)  
**Test Framework:** Playwright (`workers: 1`, `retries: 0`) against built `npm run start -- -H 127.0.0.1 -p 3000`.

---

## 1. Static Checks & Production Build (Latest Run — Exit Code `0`)

| Check Command | Result | Exact Verified Scope |
|---|---|---|
| `npm run check:catalog` | **PASS (`0`)** | Verified clean `src/` tree (zero legacy synthetic/low-poly symbol references) and presence of all `27` authenticated media files on disk (`14.5 MB`). |
| `npm run typecheck` | **PASS (`0`)** | `tsc --noEmit` across `src/` and `tests/e2e.spec.ts` completed with zero TypeScript errors. |
| `npm run build` | **PASS (`0`)** | Generated `28/28` static, SSG & dynamic routes (`/`, `/_not-found`, `/models`, `/models/[slug]` ×8, `/archives`, `/archives/[slug]` ×6, `/compare`, `/pricing`, `/dealers`, `/ownership`, `/experiences`, `/legal`, `/api/enquiries`, `/robots.txt`, `/sitemap.xml`). |

---

## 2. Playwright End-to-End Suite Results (`task-2285` — Exit Code `0`)

**Overall Summary:** `13 passed`, `3 skipped` *(desktop-only test 4 skipped intentionally on mobile & WebKit projects per `test.skip`)*, **`0 failed`** (`Duration: 2.0m`).

| Project | Test 1: Homepage, WebGL Pavilion, Inspector & Cart | Test 2: Catalog (`8+7`), Detail Zoom, Archives, Compare & Legal | Test 3: Enquiry API Validation (`400`) & Unconfigured UI Boundary (`503`) | Test 4: WebGL Fallback, 6-Viewport Overflow Matrix & WCAG 2.2 AA Axe Scan |
|---|---|---|---|---|
| **chromium-desktop** (`1440×900`) | **PASS** (`24.3s`) | **PASS** (`2.7s`) | **PASS** (`631ms`) | **PASS** (`27.5s`) |
| **chromium-mobile** (`390×844`) | **PASS** (`11.6s`) | **PASS** (`2.0s`) | **PASS** (`511ms`) | *SKIPPED* (`test.skip` non-chromium-desktop) |
| **webkit-desktop** (`1440×900`) | **PASS** (`25.8s`) | **PASS** (`3.7s`) | **PASS** (`1.1s`) | *SKIPPED* (`test.skip` non-chromium-desktop) |
| **webkit-mobile** (`390×844`) | **PASS** (`10.1s`) | **PASS** (`2.8s`) | **PASS** (`1.0s`) | *SKIPPED* (`test.skip` non-chromium-desktop) |

### Explicit Scope Notes (What Automated Suites Tested & Did Not Test)
- **Tested:** Real image load & natural dimensions across sections & `/models`; Showroom variant inspection & ambient light presets; Garage basket + `Recently Inspected` + `compareSlugs` persistence across navigation (`showroomStore.ts`); Exhibition pavilion WebGL init, keyboard chapter stepping & `pagehide` cleanup; Category door switching & Engineering 4-tab switching; Archives carousel, lightbox keyboard `Escape`, `/archives` index (`6` cards), & `/archives/rc16-factory-paddock`; `/models` segment filter (`8 -> 2 -> 8`), search `"350 EXC-F"`, compare toggle, & 7-row `ADDITIONAL_KTM_INDIA_SPECS` table; `/models/rc-390` pointer-follow zoom pan (`1.45×`) & lightbox modal; `/models/350-exc-f` `"Not published (competition trim)"`; `/compare` group filter tabs & difference-only toggle; `/pricing`, `/dealers`, `/ownership`, `/experiences`, & `/legal` (`27` manifest rows); API POST `400` on invalid payload and `503 SERVICE_UNCONFIGURED` surfaced honestly in UI; isolated WebGL-disabled context rendering 5 fallback cards; 6-viewport overflow matrix across 6 routes; and WCAG 2.2 AA Axe scans across 9 routes.
- **Not Verified Live (Blocked on Owner Credentials):** Successful HTTP `200` webhook or Resend email delivery from `/api/enquiries` requires setting `ENQUIRY_WEBHOOK_URL` or `RESEND_API_KEY` + email env vars (documented in `OWNER_ACTIONS.md`). Test 4 ran once on `chromium-desktop` and was skipped on the other 3 browser targets.
