# RaceCraft Release Checklist (`v1.0.0`)

**Release Date:** 2026-12-19  
**Target Repository:** [`https://github.com/kausikhussain/RaceCraft.git`](https://github.com/kausikhussain/RaceCraft) (`main` branch, Public)  
**Verified Release Identity:** `Kausik <kausik1027@gmail.com>` (verified GitHub email for `@kausikhussain`)

---

## 1. Automated Build & Verification Results

| Gate | Command / Tool | Observed Result | Scope & Notes |
|---|---|---|---|
| **Catalog & Asset Guard** | `npm run check:catalog` | **PASS (`0`)** | Verified clean `src/` tree (zero legacy mock symbols) and `27` authenticated files in `public/media/` (`14.5 MB`). |
| **TypeScript Check** | `npm run typecheck` | **PASS (`0`)** | `tsc --noEmit` across `src/` and `tests/` exited with zero errors. |
| **Production Build** | `npm run build` | **PASS (`0`)** | Compiled `28/28` routes via Next.js `16.5.1` (Turbopack) (`static`, `●` SSG models & archives, `ƒ` dynamic `/compare` & `/api/enquiries`). |
| **Cross-Browser Playwright QA** | `npx playwright test --reporter=list` (`task-2434`) | **PASS (`13` passed, `3` skipped, `0` failed in `2.0m`)** | Verified `chromium-desktop` (`25.1s` / `2.9s` / `713ms` / `27.6s`), `chromium-mobile` (`11.8s` / `2.0s` / `596ms`), `webkit-desktop` (`22.1s` / `3.3s` / `1.1s`), and `webkit-mobile` (`9.2s` / `2.6s` / `1.0s`). Test 4 intentionally `test.skip`s on non-`chromium-desktop` targets. |
| **Responsive Overflow Matrix** | Playwright Test 4 (`chromium-desktop`) | **PASS (`0` overflows > `2px`)** | Tested `320×568`, `390×844`, `667×375`, `768×1024`, `1280×720`, `1920×1080` across `/`, `/models`, `/compare`, `/pricing`, `/archives`, `/legal`. |
| **WCAG 2.2 AA Accessibility** | `@axe-core/playwright` (`chromium-desktop`) | **PASS (`0` serious/critical violations)** | Scanned `/`, `/models`, `/models/rc-390`, `/compare`, `/pricing`, `/archives`, `/archives/rc16-factory-paddock`, `/dealers`, `/legal`. |

---

## 2. Repository Hygiene, Media & Security Checks

- [x] **No secrets or credentials staged:** Zero `.env` / `.env.local` files exist in repository; only sanitized [`.env.example`](.env.example) is tracked.
- [x] **Production `.gitignore` configured:** Excludes `node_modules/`, `.next/`, `.env*`, temporary `.playwright-qa/` & `test-results/`, build logs, and legacy pre-refactor root prototype backups while keeping `public/media/`, `public/fonts/`, and `docs/screenshots/*.webp`.
- [x] **All README image links verified on disk:** `16` optimized WebP screenshots (`2.00 MB` total) inside [`docs/screenshots/`](docs/screenshots/).
- [x] **Full asset attribution documented:** [`docs/ASSET_CREDITS.md`](docs/ASSET_CREDITS.md) lists all `27` media assets, photographers, licenses (`CC0`, `CC BY 3.0`, `CC BY 4.0`, `CC BY-SA 4.0`), fonts, and libraries alongside `/legal`.
- [x] **Git identity verified against GitHub account (`kausikhussain`):** Local config locked to `user.name = Kausik`, `user.email = kausik1027@gmail.com`.

---

## 3. Intentional Configuration Boundaries Remaining for Owner

1. **Enquiry Lead Delivery (`/api/enquiries`):** Returns HTTP `503 SERVICE_UNCONFIGURED` cleanly until `ENQUIRY_WEBHOOK_URL` or `RESEND_API_KEY` + email env vars are configured in hosting / `.env.local` (see [`docs/OWNER_ACTIONS.md`](docs/OWNER_ACTIONS.md)).
2. **Remaining 7 Active India Trims:** Spec references live in `ADDITIONAL_KTM_INDIA_SPECS` without reused photos until licensed OEM photography is added.
