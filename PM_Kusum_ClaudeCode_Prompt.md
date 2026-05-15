# Claude Code — Build Prompt
## Co-branded PM-Kusum Solar Pump Portal (Indian Bank × Agriculture Directorate, UP) powered by SabPaisa

> Paste this entire file into Claude Code as the project brief. Everything Claude Code needs to scaffold the prototype is below: intent, stack, branding, data model, every screen, response-capture contract, and acceptance criteria. Do not skip sections — they reference each other.

---

## 0. Project intent

Build a working **prototype** of a co-branded, white-labeled digital platform that delivers the PM-Kusum Solar Pump scheme end-to-end:

- A farmer applies, pays a registration token (Phase 1), gets selected or refunded, then pays the balance farmer share (Phase 2) via online, NEFT/RTGS, or cash challan.
- The Agriculture Directorate's officers monitor the entire funnel — booking, payment, DD verification, vendor verification, installation — on a dashboard.
- Every payment event is captured back to the Agriculture Directorate's backend in real time.

**Co-branding:** Every surface carries both the **Indian Bank** logo (lockup left) and the **Department of Agriculture, Government of Uttar Pradesh** logo (lockup right), with a small "Payments powered by SabPaisa" line in the footer. This is the white-label motif: the bank fronts the offering, the department co-owns it, SabPaisa is the engine.

**Scope of this prototype:** Mock all external dependencies (SabPaisa Checkout, SMS gateway, bank rails). Use seed data. The point is a clickable, demo-able end-to-end flow — not production code. Keep the architecture clean enough that real integrations can replace mocks later.

---

## 1. Three surfaces to build

| Surface | Audience | Form factor | Primary jobs |
|---|---|---|---|
| **A. Farmer Web Portal** | Farmers (rural, Hindi-first) | Responsive web | Apply for scheme, pay Phase 1, pay Phase 2, view status |
| **B. Officer Web Dashboard** | District / state agriculture officers | Desktop web | Monitor KPIs, drill into districts, handle refunds, export reports |
| **C. Officer Mobile App** | Field officers / block-level supervisors | Mobile (PWA is acceptable for prototype) | Quick status lookup, farmer search, daily collection view, refund initiation |

All three surfaces hit the **same backend API** and read from / write to the **same data store**.

---

## 2. Tech stack (pick these unless you have a strong reason)

- **Frontend (all three surfaces):** Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui. The mobile app is a PWA (manifest + service worker), not a separate React Native build — keeps prototype scope tight.
- **Backend:** Next.js API routes (or a separate Fastify service if you prefer; keep it simple). TypeScript throughout.
- **Database:** SQLite via Prisma for the prototype. Schema must be portable to Postgres for production — no SQLite-specific column types.
- **Auth (officer surfaces):** Simple email + OTP, mocked (any 6-digit code works in dev).
- **Auth (farmer surface):** Mobile + OTP, mocked.
- **i18n:** `next-intl` or equivalent. Hindi (default) + English. All farmer-facing copy in both.
- **Charts:** Recharts.
- **Tables:** TanStack Table.
- **Mock payment gateway:** A `/mock-checkout` route that simulates SabPaisa Checkout — shows the three payment modes, lets the user pick "success / failure / pending", redirects back with a signed payload.
- **SMS:** Console log only (prototype). Show the SMS body in a dev sidebar.

---

## 3. Co-branding system

### 3.1 Visual identity

Three brand layers, used together:

- **Indian Bank** (primary bank brand): deep maroon `#5C0F2C`, gold accent `#D4A537`. Used in headers, primary CTAs, and the bank logo lockup.
- **Department of Agriculture, UP** (government brand): green `#0F7A2E`, white. Used in the department logo lockup, scheme name banner, and government notices.
- **SabPaisa** (engine, footer only): navy `#002E8B`, used in the small "Payments powered by SabPaisa" footer line and on the checkout screen.

### 3.2 Header lockup (every page, all three surfaces)

```
┌──────────────────────────────────────────────────────────────────┐
│ [Indian Bank logo]    PM-Kusum Solar Pump Scheme    [UP Agri logo]│
│                       पी.एम. कुसुम योजना                            │
└──────────────────────────────────────────────────────────────────┘
```

Left: Indian Bank wordmark. Center: scheme name in English + Hindi. Right: UP Agriculture Department emblem. Thin gold rule (`#D4A537`) separates header from content.

### 3.3 Footer (every page)

```
Powered by SabPaisa  •  RBI-authorized Payment Aggregator  •  © 2026
```

Small, muted (`#475467`). SabPaisa is the engine, not the brand owner — keep it understated.

### 3.4 Type

- Headings: Inter, weight 600, tracking -0.01em
- Body: Inter 400, 16px base
- Hindi (Devanagari): Noto Sans Devanagari, matched weights
- Tabular numbers: JetBrains Mono for currency, transaction IDs, dates in reports

### 3.5 Don't

- Don't use stock-photo farmer imagery. Use clean iconography (Lucide icons) and the official logos only.
- Don't put SabPaisa above the fold on farmer pages. SabPaisa appears only at checkout (where it's a regulatory necessity) and in the footer.
- Don't invent department branding — use the green / emblem combo as shown on the existing UP Agriculture portal.

---

## 4. Data model (Prisma schema)

This is the canonical schema. Build it exactly. Field names match the SabPaisa data spec so the prototype is a faithful demo of the production integration.

```prisma
model Farmer {
  id                String   @id // Kisan Panjikaran Sankhya, string (handles 10-digit and 12-digit formats)
  name              String
  fatherName        String?
  mobile            String   @unique
  district          String
  block             String
  village           String?  // Devanagari preserved
  createdAt         DateTime @default(now())
  bookings          Booking[]
}

model PumpSku {
  code              String   @id // SP_3HP_DC_SUB etc.
  labelHi           String   // सोलर पंप - 3 HP DC सबमर्सिबुल
  labelEn           String   // Solar Pump - 3 HP DC Submersible
  tokenAmount       Decimal  // AGDRE3 amount
  balanceAmount     Decimal  // AGDRE4 amount (farmer share)
  active            Boolean  @default(true)
}

model Booking {
  id                String   @id @default(cuid())
  farmerId          String
  farmer            Farmer   @relation(fields: [farmerId], references: [id])
  pumpSkuCode       String
  pumpSku           PumpSku  @relation(fields: [pumpSkuCode], references: [code])
  fy                String   // "2024-25"
  status            BookingStatus @default(INITIATED)
  selectionStatus   SelectionStatus @default(PENDING)
  ddStatus          VerificationStatus @default(NOT_APPLICABLE)
  companyStatus     VerificationStatus @default(NOT_APPLICABLE)
  installedAt       DateTime?
  createdAt         DateTime @default(now())
  transactions      Transaction[]
}

enum BookingStatus {
  INITIATED          // farmer started, hasn't paid token yet
  TOKEN_PAID         // AGDRE3 success
  TOKEN_FAILED       // AGDRE3 failed
  REFUNDED           // not selected, refunded
  BALANCE_PAID       // AGDRE4 success — eligible for verification
  INSTALLED          // physical pump installed
}

enum SelectionStatus { PENDING SELECTED NOT_SELECTED }
enum VerificationStatus { NOT_APPLICABLE PENDING VERIFIED REJECTED }

model Transaction {
  id                String   @id @default(cuid())
  txnId             String   @unique // SabPaisa txn_id (mocked)
  clientTxnId       String   // Department reference
  bookingId         String
  booking           Booking  @relation(fields: [bookingId], references: [id])
  paymentCode       PaymentCode
  amount            Decimal
  paymentMode       PaymentMode
  status            TxnStatus
  challanId         String?
  challanValidity   DateTime?
  bankRef           String?
  initiatedAt       DateTime @default(now())
  completedAt       DateTime?
  fy                String
  // Refund fields (populated only when refunded)
  refundId          String?
  refundAmount      Decimal?
  refundInitiatedAt DateTime?
  refundCompletedAt DateTime?
  refundBatchId     String?
}

enum PaymentCode { AGDRE3 AGDRE4 }
enum PaymentMode { CARD NETBANKING NEFT RTGS CASH_CHALLAN UPI }
enum TxnStatus { SUCCESS FAILED PENDING REFUND_INITIATED REFUNDED REFUND_FAILED }

model RefundBatch {
  id                String   @id @default(cuid())
  initiatedBy       String   // officer email
  initiatedAt       DateTime @default(now())
  totalCount        Int
  totalAmount       Decimal
  reasonCode        String   // NOT_SELECTED, DUPLICATE, OTHER
  status            String   // PROCESSING / COMPLETED / PARTIAL
}

model DistrictTarget {
  id                String   @id @default(cuid())
  district          String
  fy                String
  target            Int
  @@unique([district, fy])
}
```

### 4.1 Seed data requirements

Generate enough data to make the dashboards look real:

- **75 UP districts** with FY 2024-25 targets summing to ~53,250 (use rough proportional split)
- **~22,000 farmers** with bookings across districts, weighted realistically (more in eastern UP)
- **~21,700 successful AGDRE3 transactions** (Confirmed Booking)
- **~272 failed AGDRE3** (Not Confirmed)
- **~13,381 AGDRE4 successes** (Balance Paid)
- **~8,350 selected farmers with AGDRE4 still pending** (Remaining Amount Not Deposited)
- Refund batch examples — at least one COMPLETED batch with ~500 refunds, one PROCESSING
- Pump SKU distribution: 3HP DC and 5HP AC most common; 10HP rare
- Booking dates spread across the FY (April 2024 – March 2025)
- A few bookings per district, per FY, going back to 2022-23 (so the FY tabs aren't empty)
- Use realistic Hindi farmer names, Devanagari village names, mixed `farmerId` formats

---

## 5. The exact response-capture contract

This is the heart of the system. Every payment event must capture to three places (as in the SabPaisa flow diagram):

1. **Agriculture Directorate Backend** (this prototype's DB) — booking record updated
2. **Officer Dashboard** — refresh KPIs in real-time (use Next.js revalidation or websocket; SSE is fine)
3. **Farmer** — SMS confirmation (mocked; log to dev sidebar)

### 5.1 Mock SabPaisa webhook payload

```ts
type SabPaisaWebhook = {
  txnId: string;
  clientTxnId: string;        // booking-id + payment-code
  paymentCode: 'AGDRE3' | 'AGDRE4';
  farmerId: string;
  amount: number;
  paymentMode: 'CARD' | 'NETBANKING' | 'NEFT' | 'RTGS' | 'CASH_CHALLAN' | 'UPI';
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  challanId?: string;
  bankRef?: string;
  completedAt: string;        // ISO timestamp
  signature: string;          // HMAC-SHA256 of payload, mocked secret
}
```

### 5.2 Webhook endpoint

`POST /api/sabpaisa/webhook` — validates signature, idempotent on `txnId`, updates Booking + Transaction rows, fans out:
- DB write
- Dashboard event (SSE broadcast to connected officer clients on `/api/events/dashboard`)
- SMS log (dev sidebar)

### 5.3 Mock checkout flow

When farmer clicks "Pay" on the booking form:
1. Frontend POSTs `/api/payments/initiate` → backend creates `Transaction` row with status `PENDING`, returns redirect URL to `/mock-checkout?txnId=...`
2. Mock checkout page shows three payment-mode tiles (Card/Netbanking, NEFT/RTGS, Cash Challan), with dev-only buttons to force outcome (Success / Failure / Pending)
3. On submit, mock checkout calls the webhook endpoint with the chosen outcome, then redirects farmer back to `/farmer/booking/[id]/result`

---

## 6. Surface A — Farmer Web Portal

Routes under `/farmer/*`. Hindi default, English toggle in header.

### 6.1 Screens

1. **`/farmer`** — landing. Co-branded header. Three big tiles: "सोलर पंप के लिए आवेदन करें" (Apply for Solar Pump), "अपना आवेदन देखें" (Check My Application), "महत्वपूर्ण सूचनाएं" (Important Notices). Mirror the existing UP portal's structure but with the co-branded skin.
2. **`/farmer/apply`** — instructions screen. 8 bullet points (regulatory notices, eligibility, mobile-number warning). "आगे बढ़ें" button.
3. **`/farmer/apply/otp`** — mobile + OTP entry. Two-step: enter mobile → enter OTP. Mocked.
4. **`/farmer/apply/details`** — Kisan Panjikaran lookup (enter farmer ID, fetch and display farmer card with name, father, village, block, district). Read-only.
5. **`/farmer/apply/declaration`** — declaration text, pump SKU radio list (all active SKUs from `PumpSku` table, showing Hindi label + token amount), declaration checkbox.
6. **`/farmer/apply/confirm`** — modal confirming pump + token amount, "बुकिंग करें" button.
7. **`/mock-checkout`** — the simulated SabPaisa Checkout (Phase 1: only token amount; Phase 2: balance amount with three mode tiles).
8. **`/farmer/booking/[id]/result`** — success or failure screen. On success: booking ID, txn ID, SMS preview, "Track Status" link. On failure: retry button.
9. **`/farmer/status`** — farmer enters mobile + OTP, sees all their bookings with current state (Booked / Selected / Not Selected — Refunded / Balance Due / Installed). For Selected bookings with balance pending, prominent "Pay Balance Now" button → goes to a new Phase 2 checkout with three mode options.
10. **`/farmer/challan/[id]`** — printable cash challan PDF (use `@react-pdf/renderer`). Department branding top, Indian Bank branding (challan is paid at Indian Bank branches), validity date, amount in words and figures, farmer details, unique challan reference.

### 6.2 Critical UX

- **Mobile-first.** ~70% of farmers will use phones. Test at 360px width.
- **Hindi is default.** English is a toggle, not the other way around.
- **No jargon.** "Payment failed" → "भुगतान नहीं हो सका। कृपया दोबारा कोशिश करें।"
- **Big touch targets.** Min 44×44px buttons.
- **Confirmation modals** before every irreversible action (booking confirmation, payment initiation).
- **Cash challan must be prominent** in Phase 2. Many farmers will not pay online. Don't bury it.

---

## 7. Surface B — Officer Web Dashboard

Routes under `/officer/*`. English default, Hindi toggle. Auth required.

### 7.1 Screens

1. **`/officer/login`** — email + OTP. Mocked.
2. **`/officer`** — the **State KPI Dashboard**. Replicate exactly the 13-tile layout from the existing dashboard:
   - FY tabs across top: 2022-23, 2023-24, 2024-25, 2025-26
   - Row 1: Target, Booking, Confirmed Booking, Not Confirmed, Remaining Amount Deposited
   - Row 2: Remaining Amount Not Deposited, DD Verified, DD Rejected, Verification Pending from DD, Company Verified
   - Row 3: Reject By Company, Verification Pending by Company, Installed Pump
   - Each tile: colored header strip, large number, label. Use Indian Bank maroon for the header strip, white card body.
   - Click tile → drills into the district-wise view filtered to that KPI.
3. **`/officer/districts`** — **District-wise Tabular View**. TanStack Table. Rows: 75 districts. Columns: District (linked), Target, Booking, Booking Confirmed, Booking Not Confirmed, Remaining Amount Dep., Remaining Amount Not Dep., Verified by DD, Rejected by DD, Verification Pending on DD, Verified by Company, Rejected by Company, Verification Pending on Company, Installed Pumps. Sortable on every column. Filter chip for FY.
4. **`/officer/districts/[district]`** — block-wise drill. Same columns, rows are blocks within the district.
5. **`/officer/pumps`** — **Pump-variant Pivot**. Rows: districts. Columns: 9 pump SKUs. Cells: count toggleable between "Bookings" / "Installed".
6. **`/officer/farmers`** — **Farmer-level Register**. TanStack Table with all transactions. Columns: Sno, farmer ID, Father Name, District, Block, Pump (Hindi), Booking Date. Filters: FY, district, block, pump SKU, status, payment code, date range. Search box for farmer ID / mobile. Row click opens a slide-over with full booking + transaction history (both AGDRE3 and AGDRE4 timeline).
7. **`/officer/refunds`** — refund management. Two tabs:
   - **Initiate**: filter non-selected farmers, multi-select rows, "Initiate Refund Batch" button → confirmation modal with total count + amount → creates `RefundBatch`, transitions selected transactions to `REFUND_INITIATED`, simulates batch processing (transitions to `REFUNDED` after ~3 seconds via setTimeout).
   - **History**: table of all refund batches with status, count, amount, completion time. Click batch → see individual refunded transactions.
8. **`/officer/reports`** — export center. Five export buttons matching the data spec's five report views. Each generates a CSV (UTF-8 with BOM, so Excel renders Devanagari correctly) or XLSX (`xlsx` npm package). Show last 5 exports with download links.
9. **`/officer/settings`** — placeholder for pump SKU management, district target upload, payment code config. Read-only in prototype; show the data but don't allow edits.

### 7.2 Real-time updates

The State KPI Dashboard subscribes to `/api/events/dashboard` (SSE). When a webhook fires, the relevant tile increments without a page refresh. Demo this by opening the farmer portal in one tab and the dashboard in another — payment in tab 1 should bump the counter in tab 2 within ~2 seconds.

---

## 8. Surface C — Officer Mobile App (PWA)

Same Next.js app, but routes under `/m/*` use a mobile-optimized layout. Add a PWA manifest and service worker so it installs to home screen.

### 8.1 Screens (mobile-first cards, not tables)

1. **`/m`** — today's summary card: bookings today, collections today (₹), refunds today. Big numbers, swipeable FY selector.
2. **`/m/search`** — farmer search (ID or mobile). Result card with current status and "View Full History" link.
3. **`/m/districts`** — collapsible list of districts. Tap district → block list → tap block → farmer list.
4. **`/m/refunds`** — view-only refund batch history (initiation is desktop-only — field officers don't initiate bulk refunds from mobile).
5. **`/m/notifications`** — stream of recent webhook events (last 50). Lets field officers see real-time activity. Auto-refreshes via SSE.

### 8.2 PWA must-haves

- `manifest.json` with co-branded name "PM-Kusum Officer (Indian Bank × UP Agri)", icons, theme color (Indian Bank maroon).
- Service worker for offline shell — at minimum, the navigation chrome loads offline.
- "Add to Home Screen" prompt after 2 visits.

---

## 9. Project structure

```
/app
  /api
    /sabpaisa/webhook
    /payments/initiate
    /events/dashboard       (SSE)
    /refunds/batch
    /reports/[viewId]
  /farmer
    /apply
    /booking/[id]/result
    /challan/[id]
    /status
  /officer
    /districts
    /pumps
    /farmers
    /refunds
    /reports
  /m                          (mobile PWA routes)
  /mock-checkout
/components
  /branding                  (CoBrandedHeader, Footer, logos)
  /kpi-tile
  /tables
  /charts
/lib
  /db (prisma client)
  /sabpaisa (mock signer, webhook validator)
  /i18n (hi, en)
  /sms (console mock)
/prisma
  schema.prisma
  seed.ts
/public
  /logos (indian-bank.svg, up-agri.svg, sabpaisa.svg)
  manifest.json
/styles
  globals.css (Tailwind + brand tokens)
```

---

## 10. Acceptance criteria

The prototype is "done" for demo purposes when:

1. ✅ A farmer can complete a full Phase 1 journey on web: apply → OTP → details → declaration → pump select → mock checkout → success → SMS log shows confirmation.
2. ✅ The booking immediately appears on the Officer Dashboard (real-time SSE update visible).
3. ✅ The officer can mark the booking as "Selected" or "Not Selected" via a row action on `/officer/farmers`.
4. ✅ For "Not Selected" bookings, the officer can run a refund batch from `/officer/refunds`; status transitions to REFUND_INITIATED → REFUNDED.
5. ✅ For "Selected" bookings, the farmer can return to `/farmer/status`, see "Pay Balance Now", complete Phase 2 via any of the three payment modes (Card/NB, NEFT/RTGS, Cash Challan).
6. ✅ Choosing Cash Challan generates a printable PDF challan with Indian Bank branding, unique reference, and validity date.
7. ✅ The State KPI Dashboard's 13 tiles all show non-zero, correct numbers derived from seed + live data.
8. ✅ The District-wise, Pump Pivot, and Farmer Register views all load and filter correctly.
9. ✅ All five report exports produce valid CSV/XLSX files with Devanagari preserved.
10. ✅ Officer mobile PWA installs to home screen on Android Chrome and works in landscape and portrait.
11. ✅ Co-branded header (Indian Bank + UP Agri) appears on every page across all three surfaces.
12. ✅ Hindi/English toggle works on farmer surface; all farmer-facing strings have both translations.
13. ✅ Every webhook is idempotent — replaying the same payload twice does not double-update.
14. ✅ Webhook signature validation works (reject if HMAC mismatch).

---

## 11. What NOT to build (out of scope for prototype)

- Real SabPaisa integration. The `/mock-checkout` is the substitute.
- Real SMS gateway. Console log only.
- Real bank settlement / reconciliation files going to Indian Bank's systems.
- Real DD verification workflow or vendor (Company) verification workflow — these are department / vendor side systems; for the prototype, expose them as simple status fields the officer can manually toggle in `/officer/settings` to demonstrate the gating logic.
- Production auth (SSO, RBAC matrices). OTP + role flag on user is enough.
- Multi-tenant white-labeling. The prototype is for one tenant (Indian Bank + UP Agri). Architect for it, don't build it.
- Payment reconciliation algorithms. The reports just dump the data; reconciliation is a separate domain.

---

## 12. Build order (suggested)

1. Repo scaffold, Tailwind, brand tokens, co-branded header/footer components, logos.
2. Prisma schema + seed data (75 districts, ~22k farmers, transactions across FYs).
3. Mock checkout + webhook + idempotent transaction processing.
4. Farmer Phase 1 flow end-to-end.
5. Officer State KPI Dashboard with SSE.
6. Officer drill-downs (district → block → farmer register).
7. Refund management (initiate + history).
8. Farmer Phase 2 flow (online + NEFT/RTGS + cash challan PDF).
9. Pump pivot + report exports.
10. Mobile PWA routes (`/m/*`).
11. i18n pass — every farmer-facing string in Hindi + English.
12. Polish: real-time event indicators, loading states, empty states, error toasts.

---

## 13. Done-looks-like

A 5-minute demo where:

1. Open `/farmer` on a phone-sized window. Apply for a 3HP DC pump. Pay token. See success.
2. Switch to `/officer` on desktop. See the Booking and Confirmed Booking tiles tick up. Click "Confirmed Booking" → see the new farmer in the register.
3. Mark the farmer as "Selected" via row action.
4. Switch back to farmer view → `/farmer/status` → see "Pay Balance Now" → choose Cash Challan → see the printable PDF challan with Indian Bank branding.
5. Open another farmer, mark as "Not Selected", go to `/officer/refunds`, initiate a refund batch with that farmer in it, watch status flip to REFUNDED.
6. Export the Farmer-level Register CSV → open in Excel → verify Devanagari pump names and village names render correctly.

If the demo runs cleanly start to finish, the prototype is complete.

---

## 14. Reference data (use as-is in seed)

Sample pump SKUs (token amount confirmed only for SP_3HP_DC_SUB; placeholders for others — use realistic figures):

| code | labelHi | labelEn | tokenAmount | balanceAmount |
|---|---|---|---|---|
| SP_2HP_DC_SURF | सोलर पंप - 2 HP DC सर्फेस | Solar Pump - 2 HP DC Surface | 3,000 | 45,000 |
| SP_2HP_AC_SURF | सोलर पंप - 2 HP AC सर्फेस | Solar Pump - 2 HP AC Surface | 3,000 | 45,000 |
| SP_2HP_DC_SUB | सोलर पंप - 2 HP DC सबमर्सिबुल | Solar Pump - 2 HP DC Submersible | 4,000 | 55,000 |
| SP_2HP_AC_SUB | सोलर पंप - 2 HP AC सबमर्सिबुल | Solar Pump - 2 HP AC Submersible | 4,000 | 55,000 |
| SP_3HP_DC_SUB | सोलर पंप - 3 HP DC सबमर्सिबुल | Solar Pump - 3 HP DC Submersible | 5,000 | 75,000 |
| SP_3HP_AC_SUB | सोलर पंप - 3 HP AC सबमर्सिबुल | Solar Pump - 3 HP AC Submersible | 5,000 | 75,000 |
| SP_5HP_AC_SUB | सोलर पंप - 5 HP AC सबमर्सिबुल | Solar Pump - 5 HP AC Submersible | 7,500 | 1,25,000 |
| SP_7P5HP_AC_SUB | सोलर पंप - 7.5 HP AC सबमर्सिबुल | Solar Pump - 7.5 HP AC Submersible | 10,000 | 1,75,000 |
| SP_10HP_AC_SUB | सोलर पंप - 10 HP AC सबमर्सिबुल | Solar Pump - 10 HP AC Submersible | 12,500 | 2,25,000 |

Districts: use the full 75-district UP list (Agra, Aligarh, Allahabad/Prayagraj, Ambedkar Nagar, Amethi, Amroha, Auraiya, Ayodhya, Azamgarh, Baghpat, Bahraich, Ballia, Balrampur, Banda, Barabanki, Bareilly, Basti, Bhadohi, Bijnor, Budaun, Bulandshahr, Chandauli, Chitrakoot, Deoria, Etah, Etawah, Farrukhabad, Fatehpur, Firozabad, Gautam Buddh Nagar, Ghaziabad, Ghazipur, Gonda, Gorakhpur, Hamirpur, Hapur, Hardoi, Hathras, Jalaun, Jaunpur, Jhansi, Kannauj, Kanpur Dehat, Kanpur Nagar, Kasganj, Kaushambi, Kheri, Kushinagar, Lalitpur, Lucknow, Maharajganj, Mahoba, Mainpuri, Mathura, Mau, Meerut, Mirzapur, Moradabad, Muzaffarnagar, Pilibhit, Pratapgarh, Raebareli, Rampur, Saharanpur, Sambhal, Sant Kabir Nagar, Shahjahanpur, Shamli, Shravasti, Siddharthnagar, Sitapur, Sonbhadra, Sultanpur, Unnao, Varanasi).

---

## 15. Final note

This is a prototype to win belief, not a production system. Optimise for **clarity of the end-to-end flow**, **visual fidelity of the co-brand**, and **liveness of the data** (real-time SSE updates from farmer action → officer dashboard). Cut corners on error handling, accessibility, and edge cases where needed — but never cut corners on:

- The webhook idempotency and signature check (this is what production-readiness will look like)
- The co-branded header on every page (this is the white-label story)
- The Devanagari preservation in exports (this is the rural-India story)
- The Cash Challan flow (this is the offline-inclusion story SabPaisa is selling)

These four are the demo punchlines. Everything else is supporting cast.

— End of brief —
