# 12 — Platform Architecture Upgrade

**Product:** MitchellsCAB  
**Version:** 1.0  
**Status:** Source of truth — **founder-approved 2026-08-02**  
**Trigger:** Founder directive — stop feature thrash; multi-platform SaaS + Journey Engine  
**Relation:** Extends [06-SOFTWARE-ARCHITECTURE.md](./06-SOFTWARE-ARCHITECTURE.md); does not replace Brand/Product/UX docs

---

## 1. Approval

| Item | Owner | Status |
|------|-------|--------|
| Architecture upgrade charter (this doc) | Founder | **Approved 2026-08-02** (“approve”) |
| Journey Engine (as Job lifecycle kernel) | Founder | **Included in approval** |
| Implementation of A1+ | Engineering | Authorised to proceed when founder says `START A1` (etc.) |

**Feature freeze:** No B2/B3/X1 or ad-hoc features until A1 (ports + thin API) is underway or founder explicitly reopens product packages.

**Auth decision (locked for A1):** Option A — keep session JWT; add Bearer token for mobile; same Identity service. Supabase Auth migration deferred.

---

## 2. Verdict (why this exists)

Target shape matches Architecture doc 06. The gap is **implementation**:

| Doc intent (06) | Prototype today |
|-----------------|-----------------|
| API gateway → domain modules → Postgres | Partial: `/api/v1/*` + 3 modules; many fat routes |
| Clients consume APIs only | Mostly true; one RSC still hits Prisma |
| Payment / maps / notifications as providers | PayFast + Google helpers; names leak into schema/UI |
| Vehicle × service matrix | TS constants only — not in DB |
| Modular monolith → extract later | Single Next.js app; no monorepo |
| Multi-client ready | Web-only |
| Journey / Job lifecycle per service | Hardcoded `Trip` + `TripStatus` (Ride only) |

Do **not** greenfield rewrite. Harden the prototype into this shape, then resume product surfaces.

---

## 3. Target system

```text
┌─────────────────────────────────────────────────────────────┐
│  Clients (thin)                                              │
│  Website · Customer App · Driver App · Admin · (later)       │
│  Restaurant Portal · Merchant Portal                         │
└───────────────────────────────┬─────────────────────────────┘
                                │ HTTPS + auth
                                ▼
┌─────────────────────────────────────────────────────────────┐
│  API Gateway (authz, validation, idempotency, audit)         │
└───────────────────────────────┬─────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────┐
│  Domain services (business logic — never in UI)              │
│  Identity · Community · Trust · Catalogue · Pricing ·        │
│  Dispatch · Journey Engine · Payment · Notification · Support│
└───────────────────────────────┬─────────────────────────────┘
                                │
          ┌─────────────────────┼─────────────────────┐
          ▼                     ▼                     ▼
   PostgreSQL              Provider ports          Realtime/Storage
   (source of truth)       Payment · Maps · Notify (UX, not ledger)
```

**Book a Ride path:**

```text
Client → API → Journey Engine (Ride definition)
            → Pricing → Dispatch
            → Payment Service (port) → Notification Service (port)
            → Postgres
```

Frontend never talks to PayFast, Google billing, or SMS vendors directly.

---

## 4. Journey Engine (canonical)

MitchellsCAB must **not** hardcode ride-hailing as the only workflow shape.

### 4.1 Plain meaning

A **Journey** is one customer request from start to finish.  
Ride, Food, Parcel, and later Commerce all use the same backbone.  
Each service plugs in its own steps — not a separate platform.

### 4.2 Journey aggregate

Every Journey carries:

| Field | Role |
|-------|------|
| Service type | RIDE · FOOD · PARCEL · BUSINESS · COMMERCE |
| Shared phase | DRAFT → MATCHING → ACTIVE → SETTLING → CLOSED (or cancelled) |
| Service state | Defined by that service’s JourneyDefinition |
| Assignees | Driver/courier (and later merchant) — not forever a single “driver” FK |
| ETA · Route · Timeline | Shared UX and audit |
| Notifications · Payment · Completion | Via ports / Payment Service |

### 4.3 Two-layer status (required)

1. **Shared phases** — same for all services (lists, admin, analytics).  
2. **Service states** — typed per definition (Ride: en route → arrived → in progress; Food: preparing → courier pickup → …).

Each service registers a **JourneyDefinition**: allowed transitions, actors, pricing, vehicles, docs, UI copy.

```text
JourneyEngine.transition(journeyId, action, actor)
  → definition(serviceType)
  → validate transition
  → hooks (pricing / dispatch / payment / notify)
  → timeline event
  → persist
```

### 4.4 Constraints (non-negotiable)

- **Typed definitions** — no free-form “any JSON workflow” BPM.  
- **Ride first** — only live public definition until Year-1 gates say otherwise (G2).  
- **Orchestrates ports** — never embeds PayFast / Google / SMS.  
- **One customer app** — UI adapts by live catalogue; no fake vertical apps.  
- **Incremental migrate** — today’s `Trip` becomes Ride Journey (or Ride view over Journey); no big-bang rename freeze.

### 4.5 Naming

| Audience | Term |
|----------|------|
| Product / UX | Journey |
| Architecture doc 06 | Job lifecycle (= Journey Engine) |
| Code packages | `journey` / `JourneyEngine` |

---

## 5. Monorepo (authorised shape)

**pnpm workspaces + Turborepo** (or Nx):

```text
/apps
  website · admin · customer-app · driver-app · (api later)

/packages
  types · api-client · validation · domain · config
  design-tokens · ui-web · ui-native
  maps · payments · notifications · database
```

| Phase | Ship |
|-------|------|
| **A3a** | Extract packages; keep one Next app shipping Ride |
| **A3b** | Split website / admin when useful |
| **A4** | Expo customer + driver against same API |

Native apps consume APIs only — no second backend.

---

## 6. Backend stance

**Modular monolith first.**

| Prefer now | Defer |
|------------|--------|
| Domain modules + Journey Engine | Microservices per vertical |
| Next.js `/api/v1` as gateway | Edge Functions as primary business layer |
| Prisma → Postgres (Supabase-hosted) | Supabase JS from every screen |
| Provider ports | Swapping PayFast before PaymentPort exists |

Supabase = **Postgres + Storage + Realtime**.

---

## 7. Provider ports

### PaymentPort
`createCheckout` · `handleWebhook` (idempotent) · `refund`  
Domain method: `CASH | CARD | WALLET | …` · row stores `provider` + `providerRef`  
Adapters: PayFast first; later Yoco, Ozow, Peach, Stripe, Apple Pay, Google Pay  
UI: “Pay” / “Card” — not PayFast brand chrome

### MapsPort
`autocomplete` · `placeDetails` · `route` · `navigationUrl`  
No hardcoded Google Maps deep links in screens

### NotifyPort
Channels: `IN_APP | PUSH | SMS | WHATSAPP | EMAIL`  
Start IN_APP + EMAIL stubs; others as adapters

---

## 8. Domain model upgrades

| Area | Change |
|------|--------|
| Roles | Add `RESTAURANT`, `MERCHANT` |
| Service type | On Journey / catalogue |
| Vehicle category | CAR · SCOOTER · MOTORBIKE · BICYCLE · VAN · TAXI · TRUCK |
| Eligibility | `(serviceType × vehicleCategory × community)` |
| Journey | Shared aggregate; Ride definition first; migrate from `Trip` |
| Payments | Provider-agnostic columns; cash first-class |

Restaurant/Merchant portals: **architecture seats only** until Ride kernels are healthy.

---

## 9. Design system

B1 tokens live in `packages/design-tokens` for web + native. One language everywhere.

---

## 10. Scalability ladder

| Users | Move |
|-------|------|
| 10–1k | Modular monolith + indexes + pooling |
| 10k | Cache quotes/places; workers for webhooks/notify |
| 100k+ | Extract hot paths; optional separate API process |
| 1M | Region strategy, queue isolation, careful sharding |

Ports + Journey boundaries are the insurance — not empty microservices.

---

## 11. Authorised packages

| ID | Package | Outcome | Status |
|----|---------|---------|--------|
| **A0** | Architecture upgrade charter | This doc + Journey Engine | **Complete (approved)** |
| **A1** | Domain ports + thin API | PaymentPort, MapsPort, NotifyPort; thin routes | **Complete 2026-08-02** — see [A1-DOMAIN-PORTS.md](./A1-DOMAIN-PORTS.md) |
| **A2** | Journey schema + matrix | Journey + service definitions; vehicle × service; roles | **Complete 2026-08-02** — see [A2-JOURNEY-SCHEMA.md](./A2-JOURNEY-SCHEMA.md) |
| **A3** | Monorepo extract | `packages/*` + workspace | **Complete 2026-08-02** — see [A3-MONOREPO.md](./A3-MONOREPO.md) |
| **A4** | Native shells | Expo customer + driver on same API | **Complete 2026-08-02** — [A4-EXPO-SHELLS.md](./A4-EXPO-SHELLS.md) |

**Resume B2/B3** only after A1 at minimum (founder may reopen earlier in writing).

P1–P5 / B1 remain valid completed work. Sequencing: architecture hardening before more surface area.

---

## 12. Explicit non-goals (until later authorisation)

- Restaurant/Merchant portals now  
- Replacing PayFast before PaymentPort  
- Full Maps SDK rewrite of SVG ride map in one PR  
- Premature microservices  
- Shadow backends for mobile  
- Free-form BPM / untyped journey graphs  
- Marketing Food/Parcel as live before definitions ship

---

## 13. Next command

Founder: Architecture + F1/I1/SJ1 + **B2–B4** complete. Phase 2 brand surfaces done.

---

**Approval recorded:** Founder confirmed “approve” on 2026-08-02 — charter + Journey Engine.  
**A1 recorded:** Founder confirmed “start a1” on 2026-08-02 — domain ports + thin API complete.  
**A2 recorded:** Founder confirmed “start a2” on 2026-08-02 — Journey schema + matrix complete.  
**A3 recorded:** Founder confirmed “start a3” on 2026-08-02 — monorepo extract complete.

*End of Platform Architecture Upgrade v1.0*
