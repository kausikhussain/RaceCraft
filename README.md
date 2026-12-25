<div align="center">

<a id="top"></a>

# RaceCraft — KTM Bikeville Showroom

**An immersive architectural motorcycle showcase & verified India dossier built with Next.js App Router, Three.js WebGL, GSAP ScrollTrigger, Lenis, and Playwright.**

<p>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.5.1-0b0b0c?style=for-the-badge&logo=nextdotjs&logoColor=ffffff" />
  <img alt="React" src="https://img.shields.io/badge/React-19.3.1-0b0b0c?style=for-the-badge&logo=react&logoColor=61dafb" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Strict-0b0b0c?style=for-the-badge&logo=typescript&logoColor=3178c6" />
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-0.187.0-0b0b0c?style=for-the-badge&logo=threedotjs&logoColor=ffffff" />
  <img alt="GSAP" src="https://img.shields.io/badge/GSAP-ScrollTrigger-ff6600?style=for-the-badge" />
  <img alt="Routes" src="https://img.shields.io/badge/Build-28_Routes_Clean-ff6600?style=for-the-badge" />
</p>

[Overview](#project-overview) · [Key Features](#key-features) · [Showcase](#visual-showcase) · [Stack](#technology-stack) · [Structure](#project-structure) · [Local Setup](#installation--local-development) · [Controls](#controls--interactions) · [Credits & Docs](#asset-credits--documentation)

</div>

<p align="center">
  <img
    src="docs/screenshots/hero-showroom.webp"
    alt="RaceCraft — Dusk showroom facade and editorial hero interface"
    width="100%"
  />
</p>

> **Scrolling is walking in.** Rather than serving static motorcycle tiles, RaceCraft transitions visitors from a dusk architectural facade across a honed basalt Three.js showroom plinth hall, through a four-chapter exhibition corridor, into detailed multi-page model dossiers, live specification comparisons, and archival engineering dispatches—using exclusively verified photography, transparent open licenses, and honest API boundaries.

---

## Project Overview

RaceCraft (presented visually as the **KTM Bikeville** digital showcase) solves a recurring problem in automotive web showcases: balancing atmospheric 3D WebGL storytelling with strict product accuracy, fast initial paint, mobile ergonomics, and zero synthetic filler.

Key architectural principles implemented directly in the repository:
- **Authenticated Photography Over Fake Low-Poly 3D:** All motorcycle stages, exhibition murals, family blades, hardware dossiers, and archives use `27` verified open-license & VRTS-confirmed KTM AG cutouts/photographs in [`public/media/`](public/media/) enforced by the pre-build CI script [`scripts/check-catalog.mjs`](scripts/check-catalog.mjs). No procedural geometric bike skeletons, AI-fabricated model photos, or fake shader colour repaints are used.
- **One Coordinated Animation Clock (`ScrollDirector`):** On desktop, Lenis smooth scrolling ticks inside `gsap.ticker` alongside GSAP ScrollTrigger while touch devices retain native scroll momentum and `prefers-reduced-motion` bypasses smooth-scroll interception cleanly.
- **Section Sleeping & Safe WebGL Cleanup:** `IntersectionObserver` sleeps off-screen Three.js engines (`ShowroomEngine`, `GalleryEngine`) and carousels outside viewport bounds; `pagehide` and unmount cleanup release textures, geometries, materials, and `ResizeObserver` hooks cleanly.
- **Honest Commercial Boundaries:** Unknown or unpublished metrics remain labeled `"Not published"`; `POST /api/enquiries` validates input with Zod, enforces honeypot + rate limiting (`12` req/60s), and returns an explicit HTTP `503 SERVICE_UNCONFIGURED` boundary until owner CRM webhook or Resend keys are supplied.

---

## Key Features

- **Architectural 3D Showroom & Inspector (`#bikes`):** Five steel/concrete display bays mixing framed field photographs (`RC 390`, `390 Duke`, `390 Adventure R`) and frameless studio cutouts (`350 EXC-F`, `1290 Super Adventure S`), ceiling light baffles, subtle drifting ambient dust particles, drag-to-tilt camera motion, scroll-wheel zoom, two ambient studio light presets (`Museum Softbox`, `Amber Showroom Accent`), photo variant switching, and an isolated 5-card HTML fallback when WebGL is unavailable.
- **Four-Chapter 3D Exhibition Pavilion (`#riders`):** Spring-damped walkthrough (`01 · Mattighofen`, `02 · Factory Racing`, `03 · Enduro & Rally`, `04 · India Models`) with illuminated wall murals, `CanvasTexture` bottom typography placards, amber floor edge guides, bottom hairline walk indicator, `ArrowLeft`/`ArrowRight` chapter stepping, and interactive plinth inspection triggers.
- **Asymmetric Family Doors (`#types`):** Diagonal marquee (`OffersBand` with `Pause` control) above five skewed category blades (`Adventure`, `Naked`, `Enduro`, `Supersport`, `Touring`) that transform into full-width touch accordions below `860px`.
- **Documented Hardware Architecture (`#engineering`):** Four-pillar technical showcase (`Chromoly Trellis`, `WP APEX & XPLOR`, `DOHC Singles to LC8 V-Twins`, `Bosch Cornering & Quickshifter+`) backed by verified KTM AG studio imagery.
- **Racing Archives & Long-Form Articles (`#blogs`, `/archives`, `/archives/[slug]`):** Curved drag/button carousel + keyboard `Escape`/`Arrow` lightbox linking to dedicated editorial dispatch pages with photographer attributions and connected India motorcycle cards.
- **Multi-Page India Catalog, Macro Zoom & Comparator (`/models`, `/models/[slug]`, `/compare`):** Search/segment filtering across `8` uniquely photographed models + a separate `7`-row spec-only reference table, `Recently Inspected` pill history & persisted garage basket (`localStorage`), pointer-follow `1.35×` zoom pan over high-resolution bike imagery on `/models/[slug]`, and URL-synced multi-model comparison with category tabs (`All Specifications`, `Market & Electronics`, `Engine & Gearbox`, `Chassis, Weight & Brakes`).
- **Pricing, Ownership, Dealers & Attribution Ledger (`/pricing`, `/ownership`, `/dealers`, `/experiences`, `/legal`):** Transparent Ex-Showroom Delhi reference tables formatted via `Intl.NumberFormat("en-IN")`, outbound official KTM India calculator/dealer routes, and a full 27-asset open-license table.

---

## Visual Showcase

> Every image below is an unedited `1440×900` desktop or `390×844` (HiDPI) mobile browser capture rendered from the compiled Next.js build during Playwright QA (`docs/screenshots/*.webp`).

### Interactive 3D Plinth Showroom & Studio Inspector

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/motorcycle-lineup.webp" alt="3D showroom bays staging photographed KTM motorcycles and studio cutouts" width="100%" />
      <br /><sub><strong>02 · Showroom Plinth Hall:</strong> Framed verified photographs alongside frameless studio cutouts, ceiling baffles, and floor reflections.</sub>
    </td>
    <td width="50%">
      <img src="docs/screenshots/studio-inspector.webp" alt="KTM RC 390 Studio Inspector dialog with variant toggle and ambient lighting controls" width="100%" />
      <br /><sub><strong>Studio Inspector Dialog:</strong> Drag-to-tilt bay focus, photo variant switcher, ambient lighting toggle, published India colourways, and garage actions.</sub>
    </td>
  </tr>
</table>

### Exhibition Corridor, Asymmetric Category Blades & Engineering Dossier

<p align="center">
  <img src="docs/screenshots/exhibition-corridor.webp" alt="Four-chapter 3D architectural exhibition corridor with glowing murals and placards" width="100%" />
</p>
<p align="center"><sub><strong>03 · Architectural Exhibition Pavilion:</strong> Four-chapter walk with illuminated Wikimedia Commons & VRTS wall murals, typographic placards, amber floor edge guides, and plinth triggers.</sub></p>

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/motorcycle-families.webp" alt="Skewed motorcycle category blades displaying verified KTM Duke and Adventure photography" width="100%" />
      <br /><sub><strong>04 · Asymmetric Family Doors:</strong> Interactive desktop category blades (`Adventure`, `Naked`, `Enduro`, `Supersport`, `Touring`) with trim pricing and direct showroom launch.</sub>
    </td>
    <td width="50%">
      <img src="docs/screenshots/engineering-showcase.webp" alt="Engineered in Mattighofen 4-pillar technical dossier with VRTS 350 EXC-F studio cutout" width="100%" />
      <br /><sub><strong>05 · Engineering Architecture:</strong> Four interactive chassis, suspension, powertrain, and rider-aid dossiers anchored to VRTS studio photography.</sub>
    </td>
  </tr>
</table>

### Editorial Archives, Carousel Lightbox & Dedicated Story Articles

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/racing-archives.webp" alt="Curved Racing and Heritage Archive carousel displaying verified motorsport photography" width="100%" />
      <br /><sub><strong>06 · Archive Carousel:</strong> Curved 3D-perspective card arc showcasing KTM AG RC16 MotoGP, R&amp;D Mattighofen, French Enduro, and Goodwood FMX photography.</sub>
    </td>
    <td width="50%">
      <img src="docs/screenshots/archive-lightbox.webp" alt="Fullscreen Archive Viewer lightbox with keyboard navigation and article deep-link" width="100%" />
      <br /><sub><strong>Fullscreen Archive Lightbox:</strong> Keyboard/swipe viewer linking straight to long-form story dispatches and matched India showroom bikes.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/editorial-archives.webp" alt="Dedicated /archives magazine grid page" width="100%" />
      <br /><sub><strong>Editorial Index (<code>/archives</code>):</strong> Dedicated editorial dispatch index with photographer attribution, event year, and connected bike pricing.</sub>
    </td>
    <td width="50%">
      <img src="docs/screenshots/editorial-article.webp" alt="Individual SSG story dispatch page at /archives/rc16-factory-paddock" width="100%" />
      <br /><sub><strong>Dispatch Story Page (<code>/archives/[slug]</code>):</strong> Statically generated story breakdown paired with chassis/aero technical callouts and Wikimedia source links.</sub>
    </td>
  </tr>
</table>

### Photographed Catalogue, Macro Detail Zoom, Model Comparator & Industrial Footer

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/model-catalogue.webp" alt="Photographed KTM India catalogue grid with filters and live search" width="100%" />
      <br /><sub><strong>Photographed Catalogue (<code>/models</code>):</strong> Segment pills, search, tier filters, compare selection toggles, and <code>Recently Inspected</code> history chips.</sub>
    </td>
    <td width="50%">
      <img src="docs/screenshots/model-detail.webp" alt="KTM RC 390 model detail dossier with zoom toggle and verified OEM specs" width="100%" />
      <br /><sub><strong>Model Dossier (<code>/models/[slug]</code>):</strong> Pointer-follow zoom pan, fullscreen lightbox modal, verified photo switcher, and specification tables.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/model-compare.webp" alt="Multi-model KTM India comparison table with specification category tabs" width="100%" />
      <br /><sub><strong>Spec Comparator (<code>/compare</code>):</strong> 2-to-3 bike matrix with specification category tabs and difference-highlighting filter.</sub>
    </td>
    <td width="50%">
      <img src="docs/screenshots/footer.webp" alt="Orange industrial badge footer with bolted corner hex hardware and 350 EXC-F cutout" width="100%" />
      <br /><sub><strong>Industrial Plate Footer:</strong> Bolted orange metal badge, <code>350 EXC-F</code> studio cutout aligned on the road divider, navigation columns, and legal disclosure.</sub>
    </td>
  </tr>
</table>

### Purpose-Built Responsive Mobile (`390×844` Emulation)

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/mobile-homepage.webp" alt="Mobile Hero entrance layout at 390x844" width="68%" />
      <br /><sub><strong>Mobile Hero &amp; Nav Pill:</strong> Solid accessible menu trigger, stacked CTAs, and clean KPI spacing on small portrait viewports.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/mobile-showroom.webp" alt="Mobile 3D Showroom pyramid formation and bottom 3+2 selector dock" width="68%" />
      <br /><sub><strong>Mobile 3D Showroom Dock:</strong> Portrait bay scaling with a bottom <code>3+2</code> selector dock separating model buttons cleanly from motorcycle visuals.</sub>
    </td>
  </tr>
</table>

---

## Technology Stack

| Layer | Technologies Used (`package.json`) |
|---|---|
| **Framework & Runtime** | Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, TypeScript `7.1.2` (`strict: true`) |
| **3D & Shaders** | Direct Three.js `0.187.0` (`ShowroomEngine`, `GalleryEngine`, `@types/three`) |
| **Animation & Scroll** | GSAP `3.15.1` + `ScrollTrigger`, Lenis `1.3.30` (unified via `ScrollDirector`) |
| **Typography & Icons** | `@fontsource-variable/saira` (`wght` + `wdth`), `@fontsource/saira`, `@fontsource/saira-condensed`, `@fontsource/anton`, `lucide` `1.93.0` |
| **Styling & State** | Vanilla CSS Design Tokens (`src/styles/tokens.css`, co-located `.css`), `useSyncExternalStore` + `localStorage` |
| **Validation & Security** | `zod` `4.6.7` schema validation, honeypot trap, IP rate limiter (`12/60s`) on `/api/enquiries` |
| **Testing & QA** | `@playwright/test` `1.66.0` (Chromium + WebKit, Desktop + Mobile), `@axe-core/playwright` `4.14.1` (WCAG 2.2 AA) |

---

## Project Structure

```text
RaceCraft/
├── .env.example                    # Environment variable template (CRM webhook / Resend keys)
├── .gitignore                      # Ignores dependencies, Next builds, secrets & Playwright artifacts
├── next.config.ts                  # Next.js configuration (reactStrictMode, poweredByHeader: false)
├── package.json                    # Scripts & dependencies (check:catalog, build, typecheck, test:e2e)
├── playwright.config.ts            # 4-target cross-browser config (chromium & webkit, desktop & mobile)
├── tsconfig.json                   # Strict TypeScript compiler configuration
├── README.md                       # Primary documentation & visual showcase
├── docs/
│   ├── ARCHITECTURE.md             # System topology, WebGL engines, ScrollDirector & /api/enquiries
│   ├── ASSET_CREDITS.md            # Complete 27-asset media attribution & open-source licenses
│   ├── DEPLOYMENT.md               # Environment variables, test commands & owner launch checklist
│   └── screenshots/                # 16 optimized WebP showcase captures (desktop & mobile)
├── public/
│   └── media/                      # 27 verified showroom renders, cutouts, model photos & editorial images
├── scripts/
│   └── check-catalog.mjs           # Pre-build CI integrity check forbidding mock/legacy references
├── src/
│   ├── app/                        # Next.js App Router pages (/, /models, /archives, /compare, /pricing, /dealers, /ownership, /experiences, /legal, /api/enquiries)
│   ├── components/                 # Interactive showroom sections, modals, drawers, text & UI primitives
│   ├── data/                       # Central catalogue (bikes.ts), ASSET_MANIFEST (assetManifest.ts), routes/links (siteConfig.ts)
│   ├── lib/                        # ScrollDirector, INR formatter (en-IN), asset helpers & section observer cues
│   ├── state/                      # External Reactive Store (showroomStore.ts) & frame tracking (frameState.ts)
│   ├── styles/                     # tokens.css, globals.css & editorialPages.css
│   └── three/                      # Direct Three.js engines (ShowroomEngine.ts, GalleryEngine.ts, lightingLooks.ts)
└── tests/
    └── e2e.spec.ts                 # Cross-browser E2E, WebGL fallback, overflow matrix & WCAG 2.2 AA Axe scan
```

---

## Installation & Local Development

### Prerequisites
- **Node.js `20+`** and **`npm`**
- Optional: Playwright browsers (`npx playwright install chromium webkit`) if running the automated QA suite locally

### Setup & Commands

1. **Clone the repository and enter the directory:**
   ```bash
   git clone https://github.com/kausikhussain/RaceCraft.git
   cd RaceCraft
   ```

2. **Install dependencies and configure environment variables:**
   ```bash
   npm install
   cp .env.example .env.local
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env.local`)*

3. **Run local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Verify static integrity, TypeScript, and compiled production build:**
   ```bash
   npm run check:catalog
   npm run typecheck
   npm run build
   npm run start
   ```

5. **Run the Playwright + WCAG 2.2 AA test suite (Chromium & WebKit):**
   ```powershell
   # Clear loopback HTTP proxy env vars if present in Windows PowerShell before targeting 127.0.0.1:3000
   Remove-Item Env:http_proxy,Env:https_proxy,Env:HTTP_PROXY,HTTPS_PROXY -ErrorAction SilentlyContinue
   npx playwright test --reporter=list
   ```

### Environment Variables (`.env.example`)

| Variable | Required | Behavior When Unset |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Optional (`http://localhost:3000`) | Used for canonical URLs & `sitemap.xml` |
| `ENQUIRY_WEBHOOK_URL` | Optional | Enables HTTP `POST` lead forwarding from `/api/enquiries` |
| `ENQUIRY_WEBHOOK_SECRET` | Optional | Sent as bearer/header secret alongside webhook payload |
| `RESEND_API_KEY` | Optional | Enables transactional email fallback via Resend |
| `ENQUIRY_FROM_EMAIL` / `ENQUIRY_TO_EMAIL` | Optional | Required if `RESEND_API_KEY` is configured |

When both `ENQUIRY_WEBHOOK_URL` and `RESEND_API_KEY` are unset, `POST /api/enquiries` performs full Zod validation and rate limiting, then explicitly returns HTTP `503 SERVICE_UNCONFIGURED` rather than faking a lead confirmation.

---

## Controls & Interactions

- **Global Navigation (`Header`):** Smooth programmatic section jumps (`#home`, `#bikes`, `#riders`, `#types`, `#engineering`, `#blogs`, `#trade`, `#contact`), hover/focus `Bikes` dropdown with quick showroom launch, responsive solid mobile sheet (`Escape` to close & restore focus), Garage Basket drawer toggle, and Test Ride modal trigger.
- **3D Architectural Showroom (`#bikes`):** Click any plinth selector button to launch the bay Studio Inspector (`role="dialog"`), drag inside the stage to tilt camera angle, use mouse wheel to zoom, switch photo variants or ambient light presets, `Reset View` to snap camera back, or `Escape` to exit back to the 5-bay hall.
- **3D Exhibition Corridor (`#riders`):** Scroll vertically to progress along the 4 rooms, click bottom room buttons or press `ArrowLeft` / `ArrowRight` while focused inside the corridor HUD to step chapters, click `Inspect Photo` on any illuminated plinth, or use `Skip Pavilion ↓`.
- **Category Doors & Hardware Dossier (`#types`, `#engineering`):** Click desktop blades (`Adventure`, `Naked`, `Enduro`, `Supersport`, `Touring`) or mobile accordions to swap families; select any of the 4 technical pillars in `#engineering`.
- **Racing Archives Lightbox (`#blogs`):** Drag carousel horizontally or use `<` / `>` / `Pause` controls; open any dispatch card into fullscreen `Archive Viewer` and press `ArrowLeft`, `ArrowRight`, `Escape`, or swipe down/horizontally to navigate.
- **Model Detail (`Zoom Detail 1.35×` & Lightbox on `/models/[slug]`):** Toggle magnification and move pointer across the stage to inspect hardware details (`transformOrigin` tracking), step images with `←` / `→`, or open `Full View`.

---

## Asset Credits & Documentation

- Full file-by-file media attributions, photographers, Wikimedia Commons source URLs, open licenses (`CC0`, `CC BY 3.0`, `CC BY 4.0`, `CC BY-SA 4.0`), font licenses, and software packages are documented in [`docs/ASSET_CREDITS.md`](docs/ASSET_CREDITS.md) and rendered on the live `/legal` route.
- Core repository documentation lives cleanly inside [`docs/`](docs/): [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) (Three.js engines, clock & `/api/enquiries` boundary), [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) (environment setup, testing protocol & owner pre-launch checklist), and [`docs/ASSET_CREDITS.md`](docs/ASSET_CREDITS.md).

> **Disclaimer:** RaceCraft is an independent portfolio project created for educational and creative demonstration purposes. It is not affiliated with, endorsed by, or officially associated with KTM AG or Bajaj Auto Limited. All respective trademarks and brand assets belong to their owners.

---

## Owner Configuration Notes

- Configure `ENQUIRY_WEBHOOK_URL` or Resend environment keys per [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) before enabling live test-ride/trade lead intake.
- Add verified OEM imagery if expanding full photography coverage from the current `8` photographed models to the `7` spec-only India reference listings in `ADDITIONAL_KTM_INDIA_SPECS`.
- Verify live city-specific on-road/ex-showroom dealer figures prior to commercial launch.

<div align="center">

[Back to Top](#top)

</div>
