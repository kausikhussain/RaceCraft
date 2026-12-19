# API Integrations (`API_INTEGRATIONS.md`)

## 1. `/api/enquiries` (`POST`)
Implemented in `src/app/api/enquiries/route.ts`.

### Validation & Security Controls
- **Schema Validation (`zod`)**: Enforces `kind` (`"test-ride" | "trade-sell" | "contact" | "price-quote"`), `name` (2–100 chars), RFC email format, `phone` (`^[+\d\s-]{8,16}$`), optional `bikeId`/`finishId`/`city`, `notes` (max 600 chars), and `consent === true`.
- **Honeypot (`companyWebsite`)**: Non-empty hidden honeypot submissions return HTTP `400 SPAM_REJECTED`.
- **Rate Limiting**: Fixed-window IP limiter (`5 requests / 60s`) returning HTTP `429 RATE_LIMITED`.

### Delivery Channels & Graceful Degradation
1. **Dealer Webhook (`ENQUIRY_WEBHOOK_URL`)**: Sends authenticated JSON POST (`Bearer ENQUIRY_WEBHOOK_SECRET` if provided). Returns `{ accepted: true, channel: "webhook" }`.
2. **Email Fallback (`RESEND_API_KEY` + `ENQUIRY_FROM_EMAIL` + `ENQUIRY_TO_EMAIL`)**: Sends via `https://api.resend.com/emails` with `reply_to` set to visitor email.
3. **Unconfigured Environment (Default)**: When neither CRM webhook nor Resend keys are configured, `/api/enquiries` explicitly returns HTTP `503 SERVICE_UNCONFIGURED` and never fabricates confirmation success.

---

## 2. External KTM India Routing Boundaries
Because no public live KTM/Bajaj inventory, RTO tax calculation, or dealership stock API is exposed without merchant credentials:
- On-road pricing links directly to `https://www.ktm.com/en-in/on-road-price.html`
- Dealer addresses & bookings link directly to `https://www.ktm.com/en-in/find-a-dealer.html` and `https://www.ktm.com/en-in/book-a-test-ride.html`
- Pro-XP track & trail events link directly to `https://www.ktm.com/en-in/ktm-pro-xp.html`
