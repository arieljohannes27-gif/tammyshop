# 06 — Software Architecture

**Product:** MitchellsCAB  
**Version:** 1.2  
**Status:** Source of truth (target architecture) — founder-approved 2026-08-02; Journey Engine naming locked via [doc 12](./12-PLATFORM-ARCHITECTURE-UPGRADE.md) 2026-08-02  
**Relation:** Supersedes prototype-era `docs/MITCHELLSCAB-SOFTWARE-ARCHITECTURE.md` as the governing intent. Historical SAD may be consulted for depth; this document wins on conflict.

---

## 1. Architectural intent

Build a **modular mobility platform**, not a single-purpose taxi app.

Ride is the first vertical. Food, parcel, business delivery, and community commerce must be addable without rewriting identity, trust, payments, or community primitives.

**Geographic scale is a first-class requirement.** The platform must support the three-year expansion ladder in Company OS §12:

Mitchells Plain → greater Cape Town → Western Cape → greater South Africa

without rewriting community, pricing, dispatch, or trust for each city.

---

## 2. System shape

```text
Clients (Web / PWA → later native)
        ↓
API Gateway (authz, validation, idempotency, audit)
        ↓
Domain modules (modular monolith first)
        ↓
PostgreSQL (source of truth) + Realtime + Storage + Providers (Maps, PayFast, SMS)
```

**Principle:** Strong consistency for money and job state in Postgres. Realtime is UX, not ledger truth.

---

## 3. Shared platform kernels

These are cross-vertical:

| Kernel | Responsibility |
|--------|----------------|
| Identity & sessions | Users, roles, auth |
| Community / service area | Geo and policy scope |
| Trust & documents | Verification workflows |
| Catalogue of services | Ride / Food / Parcel / Business |
| Pricing engine | Per service + vehicle type |
| Dispatch / matching | Offers, acceptance, timeouts |
| **Journey Engine** (Job lifecycle) | Shared journey aggregate; per-service typed state machines; timeline; orchestrates payment/notify/maps ports — see doc 12 §4 |
| Payments & wallet | Cash + card providers via PaymentPort; commissions, withdrawals |
| Support & disputes | Tickets, audit |
| Notifications | Via NotifyPort (in-app → SMS/push/WhatsApp/email) |

Verticals **compose** kernels; they do not fork the company.

---

## 4. Vertical modules

| Module | Notes |
|--------|-------|
| Ride | People transport; car-first |
| Food | Merchant + courier; scooter-capable |
| Parcel | Package constraints; multi-vehicle |
| Business | Accounts, invoicing, controls |
| Commerce | Later marketplace |

Each vertical defines: job types, eligible vehicles, pricing policies, UX flows — against shared kernels.

---

## 5. Vehicle model

Vehicles are first-class:

- Car (live for ride)
- Scooter / Motorbike (delivery-first)
- Bicycle / Van (planned)

Eligibility and pricing are **matrixed** by `(service × vehicle)` — never hard-coded “all drivers do everything.”

---

## 6. Technology choices (current direction)

| Layer | Choice | Rationale |
|-------|--------|-----------|
| App | Next.js + TypeScript | One web codebase; PWA path |
| DB | PostgreSQL (Supabase) | ACID for money/jobs |
| ORM | Prisma | Speed with discipline |
| Maps | Google Maps Platform | Places, directions, tracking UX |
| Pay | Cash + PayFast | SA fit |
| Realtime | Supabase Realtime | Live job UX |
| Deploy | Vercel + Supabase | Fast iteration with clear env boundaries |

Choices may evolve; kernels must not.

---

## 7. Modular monolith → services

Start as a **modular monolith** with hard module boundaries (`modules/*`).

Extract workers/services only when:

- Load demands it, or
- Failure isolation demands it

Do not microservice prematurely.

---

## 8. Data & tenancy

- Everything meaningful is scoped by **community / service area**
- Multi-community from day one in the model — even if one community is live
- Audit sensitive actions (approvals, payouts, cancellations)

### Geographic expansion readiness

Architecture must assume the Company OS §12 ladder:

| Horizon | Architectural implication |
|---------|---------------------------|
| Year 1 — Cape Town | Many communities inside one metro; shared pricing/dispatch policies with local overrides |
| Year 2 — Western Cape | Multi-metro / corridor communities; ops roles scoped by region |
| Year 3 — Greater SA | National catalogue of communities; city-launch config, not forks |

Never encode “Mitchells Plain only” in kernels. Launch narrow; model wide.

---

## 9. Security (summary)

- Role-based access; least privilege
- Server-side fare and commission calculation only
- Document access controlled
- Secrets never in client bundles
- Full detail lives with Legal & Engineering standards

---

## 10. Non-negotiable quality bars

- Idempotent payment & job transitions
- Explicit state machines (no ambient status strings)
- Observable failures (structured logs; Sentry later)
- Feature flags / config for community policy — not redeploys for fare tweaks when avoidable

---

## 11. Prototype code

The current repository is an **experimental prototype**. Useful for learning.  
It is **not** the architecture authority. Align future implementation to this document and Product/UX principles — do not grow accidental complexity from the prototype’s path of least resistance.
