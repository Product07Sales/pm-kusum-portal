# PM-Kusum Solar Pump Portal — Prototype

Co-branded by **Indian Bank** × **Department of Agriculture, Government of Uttar Pradesh**.
Payments are processed by **SabPaisa** (mocked in this prototype).

This is an end-to-end demo of the scheme:

- **Farmer Portal** (Hindi-first, mobile-responsive) — apply, pay token, check status, pay balance, print challan.
- **Officer Dashboard** (desktop) — 13-tile State KPI dashboard, district drill-down, farmer register, refund batches, CSV reports, live SSE updates.
- **Officer Mobile (PWA)** — quick search, today's summary, live notifications.

---

## Real SabPaisa PG sandbox integration

The portal supports **two payment modes** out of the box, switchable via a single env flag:

| Mode | When used | What happens |
|---|---|---|
| **Mock** (default) | `SABPAISA_PG_ENABLED` is unset or `false` | Farmer is sent to `/mock-checkout` — a local simulator with Success / Failed / Pending buttons. Useful for offline demos. |
| **Real SabPaisa** | `SABPAISA_PG_ENABLED=true` *and* all credentials filled | Farmer is sent to `/farmer/payment/[txnId]` which auto-POSTs an encrypted `encData` blob to SabPaisa's hosted page. SabPaisa redirects back to `/api/sabpaisa/callback?encResponse=…`, we decrypt, update the booking + transaction, push an SSE event, send the SMS, and redirect to the result screen. |

### To enable the real PG

1. Open `.env` and set:
   ```env
   SABPAISA_PG_ENABLED=true
   SABPAISA_ENV=stag            # stag (sandbox) | uat | prod
   SABPAISA_CLIENT_CODE=...     # from SabPaisa onboarding
   SABPAISA_TRANS_USER_NAME=...
   SABPAISA_TRANS_USER_PASSWORD=...
   SABPAISA_AUTH_KEY=...        # base64-encoded 32-byte AES-256 key
   SABPAISA_AUTH_IV=...         # base64-encoded HMAC-SHA-384 key
   SABPAISA_CHANNEL_ID=WEB
   SABPAISA_CALLBACK_URL=https://your-domain/api/sabpaisa/callback
   ```
2. Restart the dev server. Both Phase 1 (token, AGDRE3) and Phase 2 (balance, AGDRE4) automatically route through SabPaisa.
3. Request sandbox credentials from `integration.support@sabpaisa.in`.

### Crypto specification

- **Algorithm**: AES-256-GCM (12-byte IV, 16-byte auth tag)
- **Integrity**: HMAC-SHA-384 over `iv || ciphertext+tag`
- **Wire format**: hex-encoded `hmac(48 B) || iv(12 B) || ciphertext+tag`
- **Implementation**: `lib/sabpaisa-pg.ts` (server-side, Node `crypto`)
- **Self-test**: `npx tsx scripts/sp-crypto-test.ts` — verifies round-trip + tamper rejection

### Sandbox endpoints

| Env | URL |
|---|---|
| stag (sandbox) | `https://stage-securepay.sabpaisa.in/SabPaisa/sabPaisaInit?v=1` |
| uat | `https://secure.sabpaisa.in/SabPaisa/sabPaisaInit?v=1` |
| prod | `https://securepay.sabpaisa.in/SabPaisa/sabPaisaInit?v=1` |

---

## Quick start (Windows / PowerShell)

```powershell
# 1) Install dependencies (this also generates the Prisma client)
npm install

# 2) Create the SQLite DB and seed it (this takes ~30 seconds)
npm run db:push
npm run db:seed

# 3) Run the dev server
npm run dev
```

Open <http://localhost:3000>.

> If you ever want to reset and re-seed: `npm run db:reset`.

---

## Demo credentials

| Role | Identity | OTP |
|---|---|---|
| **Farmer** | Mobile `9999900000` (Farmer ID `1111000011`, name *रमेश यादव*) | `123456` (or **any** 6-digit code) |
| **Officer** | any email, e.g. `officer.demo@up.gov.in` | `123456` (or **any** 6-digit code) |

The OTP is logged to the server console and shown in the dev hint on the verify screen.

---

## 5-minute demo path

1. **Open the farmer portal** → <http://localhost:3000/farmer>
   - Click **"सोलर पंप के लिए आवेदन करें"** → read instructions → **आगे बढ़ें**
   - Enter mobile `9999900000` → send OTP → enter `123456`
   - Farmer ID `1111000011` is pre-filled → **विवरण खोजें** → **आगे बढ़ें**
   - Tick **"मैं सहमत हूँ"**, pick a pump (e.g. *3HP DC Submersible*), click **बुकिंग करें** → confirm → **भुगतान करें**
   - On the mock checkout, pick a payment mode and click **Simulate Success**
   - You land on the success screen with txn ID + SMS preview.

2. **Open the officer dashboard** in another tab → <http://localhost:3000/officer/login>
   - Sign in with any email + `123456`
   - On the State KPI Dashboard you'll see the 13 tiles populated; the **Live Events** panel showed your booking arriving via SSE.
   - Click **Farmer Register** → find your booking (top row) → use **Select** to mark them selected.

3. **Back on the farmer tab** → <http://localhost:3000/farmer/status>
   - You'll see *Selected*. Click **शेष राशि का भुगतान करें / Pay Balance Now** → choose **Cash at Indian Bank branch** → **Simulate Success** OR click the **Cash Challan** button to render a printable challan.

4. **Refund flow**: in the officer Farmer Register, mark another booking as **Reject** → go to **Refunds** → tick the row → **Initiate Refund Batch** → confirm. The batch transitions REFUND_INITIATED → REFUNDED after ~3 seconds. Check the **History** tab.

5. **Reports**: **Officer → Reports → Download CSV**. Open in Excel — Devanagari pump & village names render correctly (UTF-8 with BOM).

---

## What's where

```
app/
  page.tsx                          landing (links to all three surfaces)
  farmer/
    page.tsx                        farmer landing
    apply/                          apply flow (instructions → OTP → details → declaration)
    status/                         "my bookings" + Pay Balance Now
    booking/[id]/result/            post-checkout result screen
    challan/[id]/                   printable cash challan
  officer/
    layout.tsx                      provides co-branded header/footer
    login/                          email + OTP
    (dash)/                         everything inside requires officer auth
      layout.tsx                    auth guard + officer nav
      page.tsx                      13-tile State KPI dashboard + SSE live ticker
      districts/                    district-wise table + block drill-down
      farmers/                      farmer register (rows = bookings, Select/Reject actions)
      pumps/                        pump-variant pivot
      refunds/                      initiate + history tabs
      reports/                      CSV exports
  m/                                officer PWA (mobile-first cards, bottom nav)
  mock-checkout/                    simulated SabPaisa Checkout
  api/
    otp/ , otp/verify/              mocked OTP
    farmers/lookup/                 Kisan Panjikaran lookup
    payments/initiate/              creates Transaction (PENDING), returns checkout URL
    sabpaisa/webhook/               HMAC-signed, idempotent, fans out DB + SSE + SMS
    mock-checkout/sign/             dev-only helper that signs payloads from the browser
    events/dashboard/               Server-Sent Events stream
    bookings/selection/             officer marks Selected / Not Selected
    refunds/batch/                  officer initiates a refund batch
    reports/farmers/                CSV with UTF-8 BOM
    officer/logout/                 clears officer cookie

lib/
  db.ts                             prisma singleton
  sabpaisa.ts                       HMAC-SHA256 sign + verify (mocked secret in .env)
  events.ts                         in-memory SSE broker
  sms.ts                            console-only SMS mock + in-memory log
  session.ts                        cookie-based farmer + officer sessions
  i18n.ts                           minimal Hindi / English dictionary
  utils.ts                          inr() / inrWords() / fmtDate() / cn()

components/
  branding/CoBrandedHeader.tsx      Indian Bank left, scheme name center, UP Agri right + gold rule
  branding/Footer.tsx               "Powered by SabPaisa" understated footer
  branding/Logos.tsx                inline SVG marks (no external assets)
  KpiTile.tsx                       colored header strip + big tabular number
  StatusBadge.tsx                   consistent status pills
  OfficerNav.tsx                    horizontal officer nav

prisma/
  schema.prisma                     canonical schema (SQLite-friendly, Postgres-portable)
  seed.ts                           ~2,200 farmers, all 75 districts, refund batches, demo farmer
```

---

## Architecture notes

- **Webhook contract**: `POST /api/sabpaisa/webhook` validates an HMAC-SHA256 signature over the canonical payload (alphabetical keys, `key=value&...`). Idempotent on `txnId`. On success it updates the transaction & booking, broadcasts an SSE event, and logs an SMS.
- **Real-time**: the officer dashboard subscribes to `/api/events/dashboard` (SSE). When a farmer's checkout posts to the webhook, the dashboard's Live Events panel updates within a second or two.
- **Devanagari preservation**: `Content-Type: text/csv; charset=utf-8` with a leading BOM byte. Excel renders Hindi correctly without any user toggle.
- **SQLite for the prototype**, Postgres-portable (no SQLite-specific column types).
- **Auth** is intentionally minimal — cookie-stored email/mobile after OTP verification. Any 6-digit code is accepted in dev.

---

## What is *not* implemented (out of prototype scope)

- Real SabPaisa integration (mocked via `/mock-checkout`).
- Real SMS gateway (console log only).
- Real DD / Company verification workflow.
- Production auth (SSO, RBAC).
- Multi-tenant white-labeling — architecture supports it, prototype is single-tenant.
- @react-pdf-rendered challan — the challan is a print-styled HTML page (use the browser's *Print → Save as PDF*) which is what most farmer-facing govt portals use anyway.

---

## Troubleshooting

- **`PrismaClient is not configured`** → run `npm run db:push` then `npm run db:seed`.
- **SSE not connecting on Windows** → make sure no browser extension is blocking EventSource. Try a fresh incognito window.
- **`npm install` fails on `prisma generate`** → delete `node_modules` and `.next`, then re-install.
- **CSV opens with garbled Hindi** → check you opened the file as UTF-8. The BOM should make Excel detect this automatically; on older Excel use *Data → From Text* and pick UTF-8.

---

© 2026 — Prototype for **Indian Bank × Department of Agriculture, UP**. Payments powered by **SabPaisa**.
