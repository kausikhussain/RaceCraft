# Deployment, Testing & Owner Configuration (`docs/DEPLOYMENT.md`)

## 1. Environment Variables (`.env.example`)

Copy `.env.example` to `.env.local` for local overrides or configure in your hosting dashboard:

| Variable | Purpose | Behavior When Unset |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical base URL for `sitemap.xml` and metadata | Defaults to `http://localhost:3000` |
| `ENQUIRY_WEBHOOK_URL` | HTTPS dealer CRM webhook receiver for `POST /api/enquiries` | Falls back to Resend email if configured, else returns `503 SERVICE_UNCONFIGURED` |
| `ENQUIRY_WEBHOOK_SECRET` | Optional `Authorization: Bearer <token>` header sent with webhook JSON | Omitted from webhook request headers |
| `RESEND_API_KEY` | Resend API key for transactional email delivery fallback | Email delivery disabled |
| `ENQUIRY_FROM_EMAIL` / `ENQUIRY_TO_EMAIL` | Verified sender and dealer destination emails (required alongside `RESEND_API_KEY`) | Email delivery disabled |

---

## 2. Verification & Build Commands

```powershell
# 1. Verify catalog media manifest and zero legacy/mock patterns
npm run check:catalog

# 2. Run TypeScript strict check across src/ and tests/
npm run typecheck

# 3. Compile optimized production bundle (28 App Router + SSG routes)
npm run build

# 4. Run cross-browser Playwright + WCAG 2.2 AA verification (Chromium + WebKit)
# Clear loopback proxy variables first if set in PowerShell:
Remove-Item Env:http_proxy,Env:https_proxy,Env:HTTP_PROXY,HTTPS_PROXY -ErrorAction SilentlyContinue
npx playwright test --reporter=list
```

`playwright.config.ts` targets `chromium-desktop`, `chromium-mobile`, `webkit-desktop`, and `webkit-mobile`, serving the production server via `npm run start -- -H 127.0.0.1 -p 3000`.

---

## 3. Owner Pre-Launch Checklist

1. **Enquiry Lead Intake:** Configure either `ENQUIRY_WEBHOOK_URL` or `RESEND_API_KEY` + `ENQUIRY_FROM_EMAIL` / `ENQUIRY_TO_EMAIL` so Test Ride, Trade-In, and Quote modals dispatch live leads instead of returning `503 SERVICE_UNCONFIGURED`.
2. **Model Photography Expansion:** Optionally supply licensed OEM imagery in [`src/data/bikes.ts`](../src/data/bikes.ts) and [`src/data/assetManifest.ts`](../src/data/assetManifest.ts) to promote the `7` spec-reference entries in `ADDITIONAL_KTM_INDIA_SPECS` into full photographed cards.
3. **Commercial Media & Pricing:** Replace retained concept renders (`public/media/hero.png`, `public/media/showroom.png`) and confirm regional city Ex-Showroom pricing & dealer API links prior to commercial launch.
4. **Hosting:** Compatible natively with **Vercel** Next.js builder or any Node `20+` runtime (`npm run build && npm run start`).
