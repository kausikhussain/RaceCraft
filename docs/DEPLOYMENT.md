# Deployment Guide (`DEPLOYMENT.md`)

## Pre-Deployment Checklist
1. Confirm official KTM India price & model sheet changes if deploying in a new quarter (`src/data/bikes.ts`).
2. Configure `NEXT_PUBLIC_SITE_URL` in your hosting environment (`Vercel` / `Node.js` container) so `sitemap.xml` emits canonical HTTPS URLs.
3. Configure either `ENQUIRY_WEBHOOK_URL` or `RESEND_API_KEY` + `ENQUIRY_FROM_EMAIL` + `ENQUIRY_TO_EMAIL` before exposing the Test Ride / Trade-In modals as live lead forms.
4. Run full verification gates:
```powershell
npm run typecheck
npm run build
npm run test:e2e
```

## Hosting Compatibility
- **Vercel / Node Runtime**: Supported natively with `next start` or Vercel Next.js builder. `/api/enquiries` runs as a Node/Serverless route; all `/models/[slug]` routes are pre-rendered statically via `generateStaticParams()`.
- **Image Optimization**: Configured with `images: { unoptimized: true }` for portable deployment without mandatory external loader quotas.
