# MitchellsCAB — Software Architecture Document (SAD)

| Field | Value |
|-------|--------|
| Document type | Software Architecture Blueprint |
| Product | MitchellsCAB |
| Status | **Phase Zero — Architecture Complete (No implementation yet)** |
| Classification | Confidential — Internal Engineering |
| Audience | Engineering, Product, Operations, Investors |
| Version | 1.0 |
| Date | 2026-08-01 |

**Governing rule:** No application code, React pages, Prisma migrations, or UI components may be implemented until this document is formally approved and a build phase is explicitly authorised.

---

# 1. Executive Summary

## 1.1 Product

**MitchellsCAB** is a community-first ride-hailing platform designed to launch in **Mitchells Plain, Western Cape**, and expand suburb-by-suburb, then city-by-city across South Africa.

It connects **customers** who need affordable, trustworthy transport with **verified drivers** who want flexible earnings, under a transparent platform that takes a fixed **10% commission** per completed trip.

The product must feel as simple as the best global e-hailing apps (Uber, Bolt, inDrive, Lyft) while being tuned for South African realities: cash culture, PayFast digital payments, PDP/licence compliance, load-shedding-tolerant UX, and strong community trust.

## 1.2 Business model

| Party | Pays / earns | Rule |
|-------|----------------|------|
| Customer | Trip fare | Cash or PayFast |
| Driver | 90% of fare | Credited to wallet after completion |
| Platform (MitchellsCAB) | **10% commission** | Calculated server-side on completed trips only |
| Future | Promotions, priority placement, B2B accounts | Version 2+ |

**No inventory commerce. No POS. No shop subscriptions.** Revenue is marketplace commission (and later optional value-added services).

## 1.3 Users

| Role | Description |
|------|-------------|
| Customer | Books rides, pays, tracks, rates |
| Driver | Supplies transport, goes online, completes trips, withdraws earnings |
| Dispatcher | Optional ops role: assist matching, handle exceptions (city scale) |
| Support Agent | Tickets, cancellations, disputes |
| Administrator | City/community operations, approvals, commissions, promotions |
| Super Administrator | Platform-wide config, multi-city, security, audit |

## 1.4 Technology (target stack)

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Client | Next.js 15 + React 19 + TypeScript | One codebase; PWA-ready; SSR for marketing/SEO |
| Styling | Tailwind CSS + shared design system | Speed + consistency |
| Motion | Framer Motion | Premium, restrained transitions |
| API | Next.js Route Handlers + modular domain services | Clear boundaries; later extractable to workers |
| ORM / DB | Prisma + PostgreSQL (Supabase) | Proven in current repo; ACID for money/trips |
| Auth | JWT session cookies (evolve to Supabase Auth optional) | Keep battle-tested session model; harden roles |
| Maps | Google Maps Platform | Places, Directions, Distance Matrix, Maps JS |
| Payments | Cash + PayFast (one-shot) from day one | SA market fit |
| Realtime | Supabase Realtime | Trip status, driver GPS, chat |
| Storage | Supabase Storage | Driver documents, vehicle photos |
| Jobs | Cron / queue (later: Inngest or BullMQ) | Timeouts, reassignment, payouts |
| Deploy | Vercel (web) + Supabase (data) | Fast launch; scale edges later |
| Observability | Structured logs + Sentry + analytics | Production reliability |

**Legacy note:** The current repository was TammyShop (inventory). Architecture mandates a **clean break**: reuse only infrastructure patterns (auth shell, UI primitives, PayFast crypto helpers, Postgres), not domain models.

## 1.5 Long-term vision

1. **Suburb OS:** Own Mitchells Plain reliability and trust.  
2. **Multi-community:** Cape Flats → Cape Town metro with `community_id` / service areas.  
3. **Multi-city SA:** Johannesburg, Durban, etc., with local ops admins.  
4. **National SaaS:** White-label or multi-tenant “city operator” mode for partners.  
5. **Mobility platform:** Scheduled rides, school runs, delivery add-ons — only after core hailing is excellent.

Architecture must not paint us into a single-suburb corner: every trip, driver, fare rule, and admin action is scoped by **service area / community** from day one, even if only one community is active at launch.

---

# 2. System Architecture

## 2.1 High-level view

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        CLIENT EXPERIENCES (PWA / Web)                    │
│  Marketing Site │ Customer App │ Driver App │ Ops Dashboard │ Admin      │
└─────────────┬───────────────┬──────────────┬──────────────┬─────────────┘
              │               │              │              │
              ▼               ▼              ▼              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     API GATEWAY (Next.js Route Handlers)                 │
│         AuthN/AuthZ │ Rate limit │ Validation │ Idempotency │ Audit       │
└─────────────┬───────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         DOMAIN MODULE LAYER                              │
│  Auth │ Booking │ Dispatch │ Trip │ Pricing │ Payment │ Wallet │         │
│  Commission │ Notify │ Ratings │ Support │ Documents │ Reporting         │
└───────┬───────────────────┬───────────────────┬─────────────────────────┘
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐   ┌────────────────┐   ┌──────────────────────────────┐
│  PostgreSQL  │   │ Supabase       │   │ External providers           │
│  (source of  │   │ Realtime +     │   │ Google Maps │ PayFast │ SMS  │
│   truth)     │   │ Storage        │   │ (future) Push │ Email        │
└──────────────┘   └────────────────┘   └──────────────────────────────┘
```

## 2.2 Frontend

- **Framework:** Next.js App Router.
- **Apps as route groups** (not separate repos at MVP): `(marketing)`, `(customer)`, `(driver)`, `(admin)`, `(ops)`.
- **State:**
  - Server Components for initial data.
  - TanStack Query for server-state (trips, wallets).
  - Zustand for ephemeral UI (map pins, draft booking).
  - Supabase Realtime subscriptions for live trip + GPS + chat.
- **Maps UI:** Google Maps JavaScript API; Places Autocomplete; custom markers; route polyline.
- **Design principles:** Large taps, minimal steps, one primary CTA per screen, premium motion, offline-tolerant empty states.

## 2.3 Backend

- **Modular monolith** first (correct for 0→10k users): domain services under `src/modules/*` with no cross-module DB table ownership leakage.
- **Later extract** Dispatch matching, GPS ingest, and payout workers to background services without changing API contracts.
- **Idempotency keys** on booking, payment initiate, accept-trip.
- **Transactional integrity** for accept (single winner), complete (fare + commission + wallet), cancel (fees if any).

## 2.4 Database

- PostgreSQL via Supabase.
- Prisma as schema/migration tool.
- Strong use of indexes on `(community_id, status)`, geospatial via lat/lng + bounding box first; PostGIS optional at 100k+.
- Soft deletes only where audit requires; money tables are append-only ledgers.

## 2.5 Authentication

- Session cookie JWT (`mitchellscab_session`) containing `userId`, `role`, `communityIds`, `sessionId`.
- Server-side session row for revoke/idle timeout.
- Password hashing (bcrypt/argon2).
- Future: phone OTP (Twilio/Africa’s Talking) as primary login for customers.
- Device binding optional for drivers (fraud).

## 2.6 Maps

| Capability | Provider API | Used by |
|------------|--------------|---------|
| Address search | Places Autocomplete | Customer booking |
| Geocode / reverse | Geocoding API | Favourites, emergency |
| Route + ETA | Directions API | Fare preview, navigation assist |
| Distance/duration | Distance Matrix | Pricing engine |
| Live map | Maps JavaScript API | Customer + Driver + Ops |
| Driver nav | External Google Maps / Waze deep link | Driver |

**Rule:** Fare-affecting calculations happen **only on the server** with server API keys.

## 2.7 Payments

- **Cash:** Selected at booking or completion; recorded as `Payment` with method CASH; status COMPLETED when trip completes (driver confirms cash received).
- **PayFast:** One-shot ITN payment; initiate → redirect/hosted → webhook → reconcile.
- Never trust client amounts; server loads trip fare.
- Refunds/disputes via Support + Admin tools (Version 1+).

## 2.8 Notifications

Channels (phased):
1. In-app notification centre (DB + Realtime)
2. Push (FCM/APNs via PWA or native later)
3. SMS for critical (driver assigned, OTP)
4. Email for receipts / admin

Events: trip requested, accepted, arrived, started, completed, cancelled, payment failed, docs approved/rejected, payout processed.

## 2.9 Storage

Supabase Storage buckets:
- `driver-documents` (private)
- `vehicle-photos` (private)
- `support-attachments` (private)
- Signed URLs for Admin/Driver access; virus scan later.

## 2.10 Real-time communication

| Channel pattern | Payload | Consumers |
|-----------------|---------|-----------|
| `trip:{tripId}` | status changes | Customer, Driver, Ops |
| `driver:{driverId}:location` | lat/lng/heading/ts | Customer (active trip), Ops |
| `trip:{tripId}:chat` | chat messages | Customer, Driver |
| `driver:{driverId}:offers` | incoming request offers | Driver |

GPS publish rate: 3–5s while ON_TRIP / EN_ROUTE; 10–15s while ONLINE idle; stop when OFFLINE.

## 2.11 API layer

- REST JSON under `/api/v1/...` for mobile/PWA clarity.
- Versioned from day one.
- OpenAPI document maintained alongside routes.
- Internal-only routes for webhooks (`/api/webhooks/payfast`).

## 2.12 State management

| Concern | Tool |
|---------|------|
| Auth session | Cookie + server `getSession` |
| Active trip | Query + Realtime |
| Booking draft | Zustand |
| Admin tables | TanStack Query + Table |
| Maps local UI | React local state |

## 2.13 Deployment

- **Web:** Vercel (preview + production).
- **DB/Storage/Realtime:** Supabase (primary region: EU or AF if available; pick closest low-latency to CPT).
- **Secrets:** Vercel env + Supabase vault.
- **Migrations:** Prisma migrate in CI; never manual prod SQL without review.

## 2.14 Monitoring

- Request logs (structured JSON)
- Error tracking (Sentry)
- Uptime checks on `/api/v1/health`
- Alerts: payment webhook failures, dispatch backlog, error rate spikes

## 2.15 Analytics

Product analytics (privacy-conscious):
- Funnel: open → set destination → request → accept → complete
- Driver: online hours, acceptance rate, cancellation rate
- Business: GMV, commission, cash vs PayFast mix
- Ops: ETA accuracy, search time to accept

## 2.16 Security (overview)

Defence in depth: TLS everywhere, least-privilege roles, signed PayFast ITN, private document storage, rate limits on auth/booking/accept, audit log for admin/driver approval, fraud signals (impossible GPS jumps, multi-account). Detailed in Section 12.

## 2.17 How parts communicate (example: completed paid trip)

1. Customer app calls `POST /api/v1/trips/{id}/complete` (or Driver does).  
2. Trip Engine validates state transition → COMPLETED.  
3. Pricing already stored; Payment Engine finalises Cash or waits/confirm PayFast.  
4. Commission System writes 10% commission + Wallet credit 90% to driver.  
5. Notification System emits events.  
6. Realtime publishes trip status.  
7. Reporting projections update asynchronously.

---

# 3. Platform Modules

Each module owns its API surface, domain services, and tables. Other modules call **public module interfaces**, not each other’s databases.

| Module | Responsibility | Depends on |
|--------|----------------|------------|
| **Identity & Auth** | Register, login, sessions, password reset, role claims | — |
| **Community / Service Area** | Communities, polygons/radius, active cities | — |
| **Customer Module** | Profile, favourites, emergency contacts | Identity, Community |
| **Driver Module** | Profile, online state, vehicle, compliance status | Identity, Documents |
| **Documents Module** | Upload, review, expiry of licence/PDP/ID/vehicle docs | Storage, Driver |
| **Booking Engine** | Pickup/drop draft, validation, create TripRequest | Maps, Pricing, Customer |
| **Pricing Engine** | Fare quote, surge (future), promo application | Maps, Promotions |
| **Dispatch Engine** | Find nearby drivers, offer, timeout, reassign | Driver location, Booking |
| **Trip Engine** | State machine, lifecycle timestamps, cancellations | Dispatch, Booking |
| **Location Module** | Driver GPS ingest, last-known position | Realtime, Driver |
| **Payment Engine** | Cash + PayFast initiate/webhook/reconcile | Trip |
| **Wallet System** | Driver ledger, holds, available balance | Payment, Commission |
| **Commission System** | 10% on complete; adjustments; reports | Trip, Wallet |
| **Chat Module** | Trip-scoped messaging | Trip, Realtime |
| **Notification System** | Fan-out to channels | All |
| **Ratings System** | Mutual ratings post-trip | Trip |
| **Support System** | Tickets, disputes | Identity, Trip |
| **Promotions Module** | Codes, campaigns | Pricing |
| **Admin Dashboard Module** | Approvals, config, overrides | All (via APIs) |
| **Operations Dashboard** | Live map, dispatch assist | Trip, Location, Dispatch |
| **Reporting Engine** | Aggregates, exports | Ledgers (read models) |
| **Marketing Website** | SEO landing, trust, waitlist | — |
| **Customer Portal** | Customer app shell | Customer modules |
| **Driver Portal** | Driver app shell | Driver modules |

**Independence rule:** A module may be developed/tested with mocked dependencies. Circular dependencies are forbidden; use domain events for side effects (e.g. `trip.completed` → Commission + Notify + Ratings prompt).

---

# 4. User Roles & Permissions

## 4.1 Role definitions

### Customer
- Manage own profile, favourites, emergency contact
- Create bookings, pay, track, chat, rate
- View own history
- Cannot see other customers/drivers’ PII beyond active trip need-to-know

### Driver
- Register, upload documents, manage vehicle
- Toggle online/offline (only if APPROVED)
- Receive/accept/reject offers (reject policy configurable)
- Update trip lifecycle states allowed to driver
- View earnings, wallet, withdraw
- Rate customers
- Cannot approve self; cannot alter fares

### Dispatcher
- View live trips and available drivers in assigned communities
- Manually reassign / cancel with reason
- Contact parties (masked)
- Cannot change platform commission config
- Cannot access Super Admin settings

### Support Agent
- Open/resolve tickets
- View trip timelines and payment status
- Issue goodwill credits within limits (Version 1+)
- Cannot approve drivers unless also granted

### Administrator (Community / City Admin)
- Approve/reject/suspend drivers
- Review documents
- Manage customers (suspend)
- Manage promotions in community
- View commissions, payments, reports for community
- Configure local fare parameters (within Super Admin bounds)

### Super Administrator
- Multi-community create/disable
- Global fare defaults, commission rate (default 10%)
- Assign Admins / Dispatchers / Support
- Platform security settings, feature flags
- Full audit access
- Impersonation only with break-glass + audit (optional, Version 2)

## 4.2 Permission matrix (summary)

| Capability | Cust | Drv | Disp | Supp | Admin | Super |
|------------|------|-----|------|------|-------|-------|
| Book trip | Y | — | — | — | — | — |
| Go online | — | Y* | — | — | — | — |
| Accept trip | — | Y* | — | — | — | — |
| Complete trip | Y† | Y | — | — | — | — |
| Approve driver | — | — | — | — | Y | Y |
| Live ops map | — | — | Y | — | Y | Y |
| Refund/adjust | — | — | — | limited | Y | Y |
| Change commission % | — | — | — | — | — | Y |
| Manage all cities | — | — | — | — | — | Y |

\* Requires APPROVED + not suspended  
† Customer may confirm cash received / rate; primary complete is Driver

---

# 5. Customer Journey (end-to-end)

1. **Discover** — Marketing site / QR / referral; understand MitchellsCAB.  
2. **Install / Open** — Mobile browser or PWA “Add to Home Screen”.  
3. **Register** — Phone/email, password or OTP; accept terms.  
4. **Verify** — Email/phone verification (phased).  
5. **Profile setup** — Name, photo optional, **emergency contact**.  
6. **Home** — Map centred on Mitchells Plain / GPS.  
7. **Set pickup** — Autocomplete or “Use my location”; adjust pin.  
8. **Set destination** — Autocomplete; optional stop later.  
9. **See estimate** — Fare range/ETA; vehicle class (standard first).  
10. **Choose payment** — Cash or PayFast.  
11. **Request ride** — Booking Engine creates request; Dispatch searches.  
12. **Searching** — UI shows searching; timeout messaging.  
13. **Matched** — Driver card: name, photo, plate, rating, ETA.  
14. **Track** — Live map; chat; call.  
15. **Driver arrived** — Notification.  
16. **Ride in progress** — Track route; share trip (future).  
17. **Completed** — Fare summary.  
18. **Pay** — If Cash: confirm; if PayFast: checkout if not pre-paid.  
19. **Rate driver** — Stars + optional comment.  
20. **Receipt** — In history; email optional.  
21. **Favourites** — Save home/work/mosque/school etc.  
22. **Rebook** — From history or favourites with fewer taps.

**Cancellation:** Available until ride started (rules/fees Version 1); must capture reason.

---

# 6. Driver Journey (end-to-end)

1. **Register** — Intent to drive; basic identity.  
2. **Document upload** — Licence, PDP, ID, vehicle registration, vehicle photos.  
3. **Pending approval** — Clear status screen; push when reviewed.  
4. **Rejected** — Reasons; resubmit.  
5. **Approved** — Can go online.  
6. **Vehicle select** — If multiple (future).  
7. **Go Online** — Location permission required; heartbeat starts.  
8. **Idle online** — Wait for offers; earnings teaser.  
9. **Receive offer** — Pickup distance, estimate, countdown.  
10. **Accept / Decline** — Accept locks trip atomically.  
11. **Navigate to pickup** — Deep link to Google Maps; EN_ROUTE status.  
12. **Arrived** — Mark arrived; customer notified.  
13. **Start trip** — After customer onboard.  
14. **Navigate to drop-off**.  
15. **Complete trip** — Confirm fare; cash collected checkbox if Cash.  
16. **Rate customer**.  
17. **Earnings** — Trip appears in daily ledger; 90% to wallet.  
18. **View day / week / month**.  
19. **View commission paid** (10% shown for transparency).  
20. **Withdraw** — Request payout; Admin/finance processes (automated later).  
21. **Go Offline** — Stop offers; stop GPS.  
22. **History** — Past trips, ratings, disputes.

**Suspension:** Immediate offline + block accepts; support path to resolve.

---

# 7. Trip Lifecycle (state machine)

## 7.1 States

| State | Meaning |
|-------|---------|
| `DRAFT` | Client-only / quote not placed |
| `REQUESTED` | TripRequest created; payment method chosen |
| `SEARCHING` | Dispatch offering to drivers |
| `ACCEPTED` | Driver assigned |
| `DRIVER_EN_ROUTE` | Driver heading to pickup |
| `DRIVER_ARRIVED` | At pickup |
| `IN_PROGRESS` | Passenger onboard; to destination |
| `COMPLETED` | Trip finished; awaiting/finalising payment |
| `PAID` | Payment settled (Cash confirmed or PayFast ITN) |
| `RATED` | Rating flow done (or skipped after timeout) |
| `CANCELLED_BY_CUSTOMER` | |
| `CANCELLED_BY_DRIVER` | |
| `CANCELLED_BY_DISPATCH` | |
| `CANCELLED_TIMEOUT` | No driver accepted |
| `FAILED_PAYMENT` | PayFast failed; recovery path |

Terminal states: `RATED` (or `PAID` if rating skipped), all `CANCELLED_*`, `FAILED_PAYMENT` (may reopen pay).

## 7.2 Happy path transitions

```text
REQUESTED → SEARCHING → ACCEPTED → DRIVER_EN_ROUTE → DRIVER_ARRIVED
  → IN_PROGRESS → COMPLETED → PAID → RATED
```

## 7.3 Timeouts & reassignment

| Timer | Default (configurable) | Action |
|-------|------------------------|--------|
| Offer to driver | 20–30s | Offer next drivers |
| SEARCHING total | 3–5 min | `CANCELLED_TIMEOUT` |
| Driver EN_ROUTE stuck | Ops alert | Dispatcher intervene |
| Rating prompt | 24h | Auto-close without rating |

**Reassignment:** If driver cancels after accept (before IN_PROGRESS), return to SEARCHING once; increment `reassign_count`; notify customer.

## 7.4 Cancellation rules (policy skeleton)

- Customer cancel in SEARCHING: free.  
- Customer cancel after ACCEPTED: optional small fee (Version 1).  
- Driver cancel after ACCEPTED: penalty score; possible temp cooldown.  
- Dispatch cancel: reason mandatory; audit.

## 7.5 Payment relative to states

- **Cash:** Method stored at REQUESTED; on COMPLETED driver confirms → PAID.  
- **PayFast:** Option A (launch): pay after COMPLETED before PAID. Option B: pre-auth at REQUESTED. **Architecture supports both; launch default = pay after complete** to match cash mental model, with PayFast checkout on completion screen.

---

# 8. Database Planning (logical model — no SQL)

## 8.1 Table catalogue

### Identity & access
| Table | Why |
|-------|-----|
| `users` | Core identity: role, phone, email, password hash, status |
| `sessions` | Revocable login sessions |
| `audit_logs` | Who did what (approvals, cancels, payouts) |
| `role_assignments` | Optional multi-role / community-scoped admin roles |

### Geography
| Table | Why |
|-------|-----|
| `communities` | Mitchells Plain first; future suburbs/cities |
| `service_areas` | Geo boundary or radius config per community |
| `fare_policies` | Base, per-km, per-min, minimum, currency ZAR per community |

### Customer
| Table | Why |
|-------|-----|
| `customer_profiles` | Customer-specific fields |
| `favourite_locations` | Saved places |
| `emergency_contacts` | Safety |

### Driver & vehicle
| Table | Why |
|-------|-----|
| `driver_profiles` | Approval status, online flag, ratings aggregate, community |
| `vehicles` | Plate, make, model, colour, active |
| `driver_documents` | Licence, PDP, ID, reg; review workflow |
| `driver_locations` | Last GPS (hot) — or separate time-series later |

### Marketplace core
| Table | Why |
|-------|-----|
| `trip_requests` | Intent to ride; quote snapshot; payment method |
| `dispatch_offers` | Which drivers were offered; accept/decline/timeout |
| `trips` | Canonical trip record + state + timestamps + fare snapshot |
| `trip_events` | Append-only state change log (debug + disputes) |
| `trip_messages` | Chat |

### Money
| Table | Why |
|-------|-----|
| `payments` | Cash/PayFast attempts and results |
| `commissions` | 10% rows linked to trips |
| `wallets` | One wallet per driver (and future customer credits) |
| `wallet_ledger_entries` | Append-only credits/debits (trip earn, withdraw, adjust) |
| `withdrawal_requests` | Driver cash-out workflow |

### Trust & ops
| Table | Why |
|-------|-----|
| `ratings` | Stars + comment; direction customer↔driver |
| `support_tickets` | Support system |
| `support_ticket_messages` | Thread |
| `notifications` | In-app notify |
| `promotions` | Campaigns/codes |
| `promotion_redemptions` | Usage tracking |

### Platform
| Table | Why |
|-------|-----|
| `feature_flags` | Gradual rollout |
| `app_configs` | Non-secret config |

## 8.2 Key relationships

- `users` 1—1 `customer_profiles` / `driver_profiles` (by role).  
- `driver_profiles` 1—many `vehicles`, `driver_documents`.  
- `communities` 1—many drivers, trips, fare_policies.  
- `trip_requests` 1—0..1 `trips`.  
- `trips` 1—many `trip_events`, `trip_messages`, `dispatch_offers`.  
- `trips` 1—many `payments`; 1—1 `commissions` (normal case).  
- `wallets` 1—many `wallet_ledger_entries`.  
- `trips` 1—many `ratings` (up to 2 directions).

## 8.3 Money integrity principles

- Ledger entries immutable.  
- Commission amount derived at completion from stored fare; rate snapshotted (so future rate changes do not rewrite history).  
- All amounts in **integer cents (ZAR)**.

---

# 9. API Planning (catalogue — no code)

Base: `/api/v1`  
Auth: Bearer session cookie unless marked Public.  
Errors: `{ "error": { "code", "message" } }`

## 9.1 Auth
| Method | Path | Auth | Input | Output |
|--------|------|------|-------|--------|
| POST | `/auth/register` | Public | role, phone/email, password, name | user + session |
| POST | `/auth/login` | Public | credentials | session |
| POST | `/auth/logout` | User | — | ok |
| POST | `/auth/forgot-password` | Public | email/phone | ok |
| POST | `/auth/reset-password` | Public | token, password | ok |
| GET | `/auth/me` | User | — | profile + role |

## 9.2 Customer
| Method | Path | Auth | Notes |
|--------|------|------|-------|
| GET/PATCH | `/customer/profile` | Customer | |
| GET/POST/DELETE | `/customer/favourites` | Customer | |
| GET/PUT | `/customer/emergency-contact` | Customer | |
| GET | `/customer/trips` | Customer | history |

## 9.3 Driver
| Method | Path | Auth | Notes |
|--------|------|------|-------|
| POST | `/driver/register` | User→Driver | creates driver profile PENDING |
| GET/PATCH | `/driver/profile` | Driver | |
| POST | `/driver/online` | Driver APPROVED | body: lat/lng |
| POST | `/driver/offline` | Driver | |
| POST | `/driver/location` | Driver online/on-trip | GPS ping |
| GET | `/driver/offers` | Driver | pending offers |
| GET | `/driver/earnings` | Driver | day/week/month |
| GET | `/driver/commissions` | Driver | transparency |
| GET | `/driver/wallet` | Driver | balance |
| POST | `/driver/withdrawals` | Driver | amount |
| CRUD | `/driver/vehicles` | Driver | |
| CRUD | `/driver/documents` | Driver | upload metadata + storage path |

## 9.4 Booking & pricing
| Method | Path | Auth | Input | Output |
|--------|------|------|-------|--------|
| POST | `/pricing/quote` | Customer | pickup, dropoff | fareCents, distance, eta, quoteId |
| POST | `/trips/requests` | Customer | quoteId, paymentMethod, promo? | requestId, status SEARCHING |

## 9.5 Dispatch & trips
| Method | Path | Auth | Notes |
|--------|------|------|-------|
| POST | `/trips/offers/{id}/accept` | Driver | idempotent; wins lock |
| POST | `/trips/offers/{id}/decline` | Driver | |
| GET | `/trips/{id}` | Party to trip / Admin | |
| POST | `/trips/{id}/en-route` | Driver | |
| POST | `/trips/{id}/arrived` | Driver | |
| POST | `/trips/{id}/start` | Driver | |
| POST | `/trips/{id}/complete` | Driver | |
| POST | `/trips/{id}/cancel` | Customer/Driver/Disp | reason |
| GET | `/trips/active` | Customer/Driver | current |

## 9.6 Payments
| Method | Path | Auth | Notes |
|--------|------|------|-------|
| POST | `/payments/trips/{id}/cash/confirm` | Driver/Customer | marks PAID |
| POST | `/payments/trips/{id}/payfast/initiate` | Customer | returns checkout fields/url |
| POST | `/webhooks/payfast` | Public+signature | ITN |
| GET | `/payments/{id}` | Owner/Admin | |

## 9.7 Chat & ratings
| Method | Path | Auth |
|--------|------|------|
| GET/POST | `/trips/{id}/messages` | Trip parties |
| POST | `/trips/{id}/ratings` | Trip parties after PAID/COMPLETED |

## 9.8 Admin / Ops / Support
| Method | Path | Auth |
|--------|------|------|
| GET/POST | `/admin/drivers/{id}/approve` | Admin+ |
| POST | `/admin/drivers/{id}/reject` | Admin+ |
| POST | `/admin/drivers/{id}/suspend` | Admin+ |
| GET | `/admin/documents` | Admin+ |
| POST | `/admin/documents/{id}/review` | Admin+ |
| GET | `/admin/trips/live` | Admin/Dispatcher |
| GET | `/admin/payments` | Admin+ |
| GET | `/admin/commissions` | Admin+ |
| CRUD | `/admin/promotions` | Admin+ |
| CRUD | `/admin/fare-policies` | Admin+/Super |
| GET | `/admin/reports/*` | Admin+ |
| CRUD | `/support/tickets` | User create; Agent manage |
| POST | `/ops/trips/{id}/reassign` | Dispatcher |

## 9.9 Platform
| Method | Path | Auth |
|--------|------|------|
| GET | `/health` | Public |
| GET | `/communities` | Public/User | active communities |

---

# 10. UI Planning (screens inventory)

## 10.1 Marketing website
- Home (hero, how it works, safety, CTA)
- For Drivers
- Safety / Trust
- Communities (Mitchells Plain)
- FAQ
- Terms / Privacy
- Contact
- Login / Register gateways

## 10.2 Customer app
- Splash / Onboarding
- Login, Register, Forgot/Reset password
- Home (map)
- Set pickup sheet
- Set destination sheet
- Fare estimate + payment method sheet
- Requesting / Searching
- Trip active (track, chat, call)
- Driver arrived banner
- In-ride screen
- Trip completed / payment
- PayFast return success/failure
- Rate driver modal
- Trip history list + detail
- Favourites list + add/edit
- Emergency contact
- Profile / settings
- Notifications
- Support ticket create
- Empty / error / offline states

## 10.3 Driver app
- Login / Register
- Document upload wizard (each doc type)
- Pending approval
- Rejected + resubmit
- Home offline / online toggle
- Incoming offer modal (countdown)
- Active trip: navigate CTA, status buttons (En route / Arrived / Start / Complete)
- Cash confirm dialog
- Rate customer modal
- Earnings (day/week/month tabs)
- Commission list
- Wallet + withdraw dialog
- Vehicle manage
- Trip history
- Profile / settings
- Notifications
- Support

## 10.4 Admin dashboard
- Login
- Overview KPIs
- Drivers queue (pending approval)
- Driver detail + docs viewer/approve/reject
- Customers list + suspend
- Live trips table + map
- Trip detail timeline
- Payments ledger
- Commissions ledger
- Withdrawals queue
- Promotions CRUD
- Fare policy editor
- Support tickets
- Reports: revenue, rides, cash vs PayFast
- Audit log viewer
- Admin user management (Super)

## 10.5 Operations dashboard
- Live city map (drivers + trips)
- Dispatch queue
- Reassign / cancel dialogs
- Incident tools
- SLA timers

## 10.6 Shared dialogs
- Confirm cancel
- Permission location denied help
- Generic error toast
- Image lightbox for docs

---

# 11. Folder Structure (enterprise modular monolith)

```text
mitchellscab/
├── apps/                          # optional later; start single Next app
│   └── web/                       # if monorepo split later
├── src/
│   ├── app/                       # Next.js routes ONLY (thin)
│   │   ├── (marketing)/
│   │   ├── (customer)/
│   │   ├── (driver)/
│   │   ├── (admin)/
│   │   ├── (ops)/
│   │   ├── (auth)/
│   │   └── api/
│   │       ├── v1/
│   │       └── webhooks/
│   ├── modules/                   # domain modules (business logic)
│   │   ├── identity/
│   │   ├── community/
│   │   ├── customer/
│   │   ├── driver/
│   │   ├── documents/
│   │   ├── booking/
│   │   ├── pricing/
│   │   ├── dispatch/
│   │   ├── trip/
│   │   ├── location/
│   │   ├── payment/
│   │   ├── wallet/
│   │   ├── commission/
│   │   ├── chat/
│   │   ├── notification/
│   │   ├── ratings/
│   │   ├── support/
│   │   ├── promotions/
│   │   └── reporting/
│   ├── components/                # shared presentational UI
│   │   ├── ui/
│   │   ├── maps/
│   │   └── layouts/
│   ├── lib/                       # infra: prisma, auth, payfast, maps client
│   ├── config/                    # env schema, constants
│   ├── types/
│   └── styles/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── docs/
│   └── MITCHELLSCAB-SOFTWARE-ARCHITECTURE.md  ← this file
├── scripts/
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```

**Rule:** Route handlers validate + call module services. No SQL in React components. No business rules in pure UI files.

---

# 12. Security Architecture

## 12.1 Authentication
- Secure, HTTP-only, SameSite cookies for sessions
- Password complexity + breach checks (later)
- Session idle timeout + absolute expiry
- Forced logout on role/status change (suspend)

## 12.2 Authorization
- Role + community scoping on every admin/ops query
- Trip access: only parties + privileged ops
- Document URLs: short-lived signed URLs only

## 12.3 Encryption
- TLS in transit
- Secrets in env vault
- DB encryption at rest (Supabase)
- Sensitive docs never in public buckets

## 12.4 Rate limiting
- Auth endpoints (brute force)
- Quote/request endpoints (fare scraping)
- Accept endpoint (race abuse)
- GPS ingest (spam)

## 12.5 Fraud prevention
- Impossible travel / GPS teleport detection
- Multi-account device signals (later)
- Driver acceptance/cancel abuse scoring
- Promo abuse limits
- PayFast signature verification mandatory
- Server-side fare authority

## 12.6 Audit logs
- Driver approve/reject/suspend
- Manual reassign/cancel
- Wallet adjustments
- Fare policy changes
- Admin logins (Super)

## 12.7 Driver verification
- Mandatory docs: licence, PDP, ID, vehicle reg, vehicle photos
- Human (Admin) review before ONLINE
- Expiry dates + renewal prompts (Version 1)

## 12.8 Customer verification
- Phone verification before first ride (target)
- Emergency contact encouraged before night rides
- Block list / suspend

## 12.9 Privacy
- POPIA-aligned data retention
- Mask phone numbers in UI where possible (`tel:` links without exposing full number in chat — progressive)
- Right to export/delete (Version 2)

---

# 13. Scaling Strategy

| Scale | Users (order) | Architecture posture |
|-------|---------------|----------------------|
| **100** | Launch Mitchells Plain | Modular monolith on Vercel + Supabase; single community; polling fallback OK |
| **1,000** | Busy suburb | Add indexes; Realtime; basic Sentry; read replicas not yet |
| **10,000** | Multi-suburb | Split background jobs (timeouts, matching); Redis for offer locks; PostGIS optional; CDN assets |
| **100,000** | Metro | Extract Dispatch + GPS ingest services; shard location by community; queue-based matching; dedicated ops staff tools; caching for fare policies |
| **1,000,000** | National | Multi-region consideration; city tenancy isolation; data warehouse for analytics; native apps; 24/7 NOC; formal SLA; possibly separate payment microservice |

**Always true:** Money and trip state stay strongly consistent in Postgres transactions; Realtime is for UX, not source of truth.

---

# 14. Development Roadmap

## 14.1 Phase Zero — Architecture (this document)
- SAD approved by Product + Engineering owner  
- **No feature coding until approval**

## 14.2 MVP (Launch Mitchells Plain)
**Goal:** Real rides with cash + PayFast, verified drivers, 10% commission.

Includes:
- Purge TammyShop domain; MitchellsCAB shell
- Auth roles: Customer, Driver, Admin
- Maps pickup/drop-off + quotes
- Booking → SEARCHING → Accept → lifecycle → Complete
- Cash + PayFast
- Commission + simple driver earnings
- Driver doc upload + Admin approve
- Customer + Driver + Admin essential screens
- One community: Mitchells Plain

Excludes (explicitly): chat polish, advanced fraud, multi-city, native apps, surge pricing.

## 14.3 Version 1 — Reliable ops
- Live GPS tracking polished
- In-trip chat
- Dispatcher / Ops live map
- Withdrawal workflow
- Ratings both ways
- Support tickets
- Stronger notifications (push/SMS)
- Cancellation policy enforcement

## 14.4 Version 2 — Growth
- Promotions
- Favourites + emergency UX excellence
- Multiple communities / Cape Town expansion
- Advanced reporting
- Customer credits / referral
- Improved PayFast edge cases + refunds

## 14.5 Version 3 — Scale
- Native apps (or Capacitor)
- Automated payouts
- Surge / demand heat
- SLA tooling, fraud ML signals
- OpenAPI partner integrations

## 14.6 Future
- Scheduled rides, school contracts, delivery
- White-label city SaaS
- In-app advertising / partnerships
- Multi-country (currency, compliance packs)

---

# Appendix A — Non-goals (MVP)

- Inventory, POS, shop storefront, Lekka branding  
- Cryptocurrency payments  
- Fully autonomous dispatch without human Admin at launch  
- Building a custom map tile server  

# Appendix B — Approval gate

| Approver | Sign-off |
|----------|----------|
| Product Owner | Business model + journeys |
| Chief Architect | Modules + data + API |
| Security | Section 12 acceptable for MVP |
| Engineering Lead | Roadmap capacity |

**Upon written approval of this SAD:** implementation may begin with **MVP (Section 14.2)** only, unless a different phase is explicitly authorised.

---

*End of MitchellsCAB Software Architecture Document v1.0*
