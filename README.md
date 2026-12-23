# Elegant You — Personalized Clothing & Fragrance Storefront

A responsive full-stack ecommerce storefront and personal style consultation experience for **Elegant You**.

## Key Features

1. **Editorial Storefront & Product Pages**
   - Warm alabaster, espresso, and champagne-bronze luxury palette with Cormorant Garamond + Inter typography.
   - Inclusive clothing catalog (`XXS–4XL`) with made-to-order options, fabric, fit, and care details.
   - Small-batch fragrance catalog (`2 ml Discovery Vial`, `30 ml`, `50 ml`, `100 ml`) with top/heart/base scent notes and dynamic option pricing.

2. **Guided AI Style & Fragrance Consultation (`/consultation`)**
   - **Customer-first rule**: Requires the customer to describe or select their own style before generating any suggestion (enforced in both UI and API).
   - Collects preferred colors, occasions, fit, comfort, budget, optional complexion undertones (non-prescriptive), and scent preferences (fresh, floral, woody, warm, sweet).
   - **Consent-gated body/fit step**: Explicit consent choice with a clear skip option; skipped notes are never stored or forwarded.
   - Pause, resume, restart, edit any answer, and keep/skip each AI recommendation before adding to bag.
   - Clearly separates **AI recommendations** from confirmed orders.

3. **Real Owner Notification & Approval Gate (`/cart`, `/requests`, `/checkout`, `/owner`)**
   - Orders **cannot** be placed unless a real configured notification succeeds and the owner approves the request.
   - Supports **Signed HTTPS Webhook** (HMAC-SHA256 `X-Elegant-You-Signature`), **Resend Email API**, or **SMTP** via `nodemailer`.
   - When no notification channel is configured (or delivery fails), the server honestly returns HTTP `503` and the UI tells the customer their request was **not** submitted, keeping checkout locked and offering safe retry.
   - Never simulates a successful notification or approval.

4. **Order Estimates & Status Tracking (`/orders`)**
   - Displays made-to-order production and shipping estimates before ordering and requires explicit acknowledgement that dates are estimates and may change.
   - Live milestone timeline (Confirmed → In Production → Quality Check → Shipped → Delivered) backed by server records.

## Local Development

```bash
cp .env.example .env
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000`

### Enabling Real Owner Notification & Owner Portal

Edit `.env` (see `.env.example`):

- Set `OWNER_ADMIN_TOKEN` to a strong random secret to unlock `/owner`.
- Configure **one** real notification channel:
  - **Webhook**: `OWNER_WEBHOOK_URL` (+ optional `OWNER_WEBHOOK_SECRET` for HMAC signing)
  - **Resend**: `RESEND_API_KEY`, `OWNER_EMAIL`, `EMAIL_FROM`
  - **SMTP**: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `OWNER_EMAIL`, `EMAIL_FROM`
- Optionally set `OPENAI_API_KEY` or `GEMINI_API_KEY` to enrich the consultation opening summary (product recommendations remain strictly grounded in the server catalog).

## Tests & Production Build

```bash
npm run typecheck
npm run build
npm run test:api
npm start
```
