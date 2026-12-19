# Environment Setup (`ENVIRONMENT_SETUP.md`)

## Prerequisites
- **Node.js:** `>= 20.x`
- **npm:** `>= 10.x`

## Installation
```powershell
npm install
```

## Optional Environment Variables (`.env.local`)
Copy `.env.example` to `.env.local` to activate CRM webhook / email submission or custom canonical domain:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENQUIRY_WEBHOOK_URL=
ENQUIRY_WEBHOOK_SECRET=
RESEND_API_KEY=
ENQUIRY_FROM_EMAIL=
ENQUIRY_TO_EMAIL=
```

## Local Scripts
| Command | Purpose |
|---|---|
| `npm run dev` | Starts Next.js Turbopack dev server (`http://localhost:3000`) |
| `npm run typecheck` | Runs strict TypeScript validation (`tsc --noEmit`) |
| `npm run check:catalog` | Verifies asset presence & scans `src/` against retired UI screenshots |
| `npm run build` | Validates catalog & compiles production `.next` bundle |
| `npm run start` | Serves production build on port `3000` |
| `npm run test:e2e` | Runs Chromium + WebKit Playwright E2E, responsive & accessibility checks |
| `npm run models` | Regenerates static binary `.glb` scenes via `export.mjs` (optional utility) |
