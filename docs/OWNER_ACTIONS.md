# Owner Actions Required for Commercial Production Launch

While the application builds, passes all automated verification checks, and documents every provenance boundary honestly, the following items require **project owner / brand authorization credentials or external licensing** before commercial dealer launch:

---

## 1. Enquiry Delivery Backend (Currently Returns HTTP `503 SERVICE_UNCONFIGURED`)

Set one of the following pairs in `.env.local` or your deployment environment ([src/app/api/enquiries/route.ts](src/app/api/enquiries/route.ts)) to switch enquiry forms (`Test Ride`, `Trade-In Valuation`, `On-Road Quote`, `Contact Showroom Desk`) to live delivery:

- **Option A — Dealer Webhook:**
  - `ENQUIRY_WEBHOOK_URL` — HTTPS endpoint for your CRM / dealer lead receiver.
  - `ENQUIRY_WEBHOOK_SECRET` *(optional)* — Sent as `Authorization: Bearer <secret>`.
- **Option B — Transactional Email (Resend):**
  - `RESEND_API_KEY`
  - `ENQUIRY_FROM_EMAIL` — Verified sender address.
  - `ENQUIRY_TO_EMAIL` — Recipient inbox at the dealership desk.
- Optional public site canonical URL for `sitemap.xml`:
  - `NEXT_PUBLIC_SITE_URL` (defaults to `http://localhost:3000`).

---

## 2. Commercial Brand Assets & Full Model Coverage

1. **Licensed Official KTM India Model Photography (Remaining 7 Models):**
   - `160 Duke`, `RC 160`, `250 Duke`, `250 Adventure`, `390 Enduro R (860 mm India-spec)`, `390 Duke R (LC4c 399 cc)`, and `390 Adventure X / S` are currently placed in the transparent `ADDITIONAL_KTM_INDIA_SPECS` reference directory rather than the photographed grid because unique openly-licensed model-specific photos were unavailable in Wikimedia Commons. Obtaining KTM India press/dealer media grants allows adding them cleanly into `src/data/bikes.ts` and `src/data/assetManifest.ts`.
2. **True Multi-Finish OEM Studio Cutouts or Licensed CAD `.glb` Assets:**
   - Current "Variant" switchers swap real CC-licensed photographs without faking colour tints. If an interactive paint configurator across all Indian OEM SKUs (`Atlantic Blue`, `Electronic Orange`, `GP Edition`, etc.) or interactive 360° rotatable 3D bikes is desired commercially, provide either official color-matched studio cutout series per colorway or properly licensed manufacturer CAD `.glb` models.
3. **Hero Showroom Film / Photography Commercial Release:**
   - `hero.png` and `showroom.png` are retained concept renders from the project brief. Replace them with real showroom photography from an authorized Bengaluru dealership or approved brand press kit if publishing under an official store identity.

---

## 3. Live Ex-Showroom / RTO Dealer Pricing Feed & Trademark Approval

1. Confirm live city Ex-Showroom pricing (`2026-12-18` reference dates) with the target Indian state dealership group (Bengaluru / Karnataka vs Delhi baseline notes) prior to quoting commercial transactions.
2. Integrate an official dealer locator & booking API if native in-app dealership slot scheduling is required instead of routing users to `ktm.com/en-in`.
3. Update `SITE_IDENTITY` and `/legal` disclosures only upon written trademark authorization from KTM AG / Bajaj Auto Limited.
