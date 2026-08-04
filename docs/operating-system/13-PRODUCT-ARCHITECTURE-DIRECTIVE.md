# 13 — Product & Architecture Directive

**Product:** MitchellsCAB  
**Version:** 1.0  
**Status:** Source of truth — **founder-approved 2026-08-02** (`1` / APPROVE DIRECTIVE)  
**Classification:** Confidential — internal operating directive  
**Role of this doc:** North-star Product Operating System. On conflict with older prototype code or marketing copy, **this document + docs 01–12 win**. Implementation still proceeds only via authorised packages.

**Relation:** Consolidates and extends Company OS, Brand Bible, Design System, Product/UX principles, Architecture (06), and Platform Upgrade (12). Does not replace Legal claims discipline (09).

---

## 0. Mandate

Engineering is not “build pages.”  
Engineering builds a **technology company**.

Roles assumed when executing under this directive:

- CTO · CPO · Chief UX · Principal Architect · Lead Frontend  

Every design, architecture, and engineering decision must support the mission below.

---

## 1. First principles

Never build features only because competitors have them.

Always ask:

1. Why does this feature exist?  
2. Who does it serve?  
3. Does it reduce friction?  
4. Does it increase trust?  
5. Does it simplify the customer experience?  
6. Will this still make sense at **1,000,000 users**?

If any answer is no — redesign it.

**Simplicity is a competitive advantage.**

---

## 2. What MitchellsCAB is

MitchellsCAB is **not** a taxi company.  
MitchellsCAB is a **Mobility Technology Platform**.

Ride hailing is the first product. The platform is designed from day one for:

- Ride Hailing  
- Food Delivery  
- Parcel Delivery  
- Business Logistics  
- Community Commerce  

Customers should always feel they are using **MitchellsCAB** — not a bundle of separate apps.

---

## 3. Mission

Build South Africa’s most trusted community mobility platform.

We compete through: **Trust · Safety · Technology · Design · Simplicity · Fairness · Community**

---

## 4. Design philosophy

**Design confidence. Not interfaces.**

- Every screen removes uncertainty  
- Every interaction reduces effort  
- Every animation has purpose  
- Every page has one primary objective  

If users need training, we have failed.

### Brand feeling

Premium · Modern · Friendly · Minimal · Human · Trustworthy · Community-driven · Technology-first  

Learn from the principles of Apple, Uber, Airbnb, Stripe, Linear — **never copy their skins**.

### Visual language (locked with B1)

| Colour | Role |
|--------|------|
| Matte black | Structure, confidence |
| White | Primary canvas |
| Silver grey | Calm surfaces |
| Mustard yellow | Actions, journey progress, live highlights |
| Accent blue | Maps, live tracking, location pins, status on map only |

Never overuse yellow. Never use blue as brand CTA.

### Typography

Modern geometric sans (Sora display + Inter body — B1).  
Avoid hotel / fashion / editorial / law-firm type.

---

## 5. Platform shape

| Surface | Now / later |
|---------|-------------|
| Marketing website | Live (Next.js) |
| Customer mobile app | A4 — Expo |
| Driver mobile app | A4 — Expo |
| Admin dashboard | Live (web) |
| Operations dashboard | Live (ops routes) |
| Restaurant / Merchant / Business portals | Architect seats; ship later |

All clients share one API-first backend.

### Technology direction

- Frontend: Next.js · React Native + Expo  
- Data: Supabase-hosted PostgreSQL · Realtime · Storage  
- Auth: shared Identity (JWT today; Supabase Auth optional later)  
- Edge Functions: optional workers later — **modular monolith first** (doc 06 / 12)

### API-first

Business logic lives in backend services.  
Frontends never own pricing, commission, dispatch, or settlement rules.

### Modular engines (target)

| Engine | Status vs codebase |
|--------|--------------------|
| Journey Engine | **Exists** (A2) — Ride definition live |
| Pricing Engine | **Exists** (module) |
| Payment Engine | **Port exists** (A1) — PayFast adapter |
| Notification Engine | **Port exists** (A1) — thin channels |
| Dispatch Engine | **Partial** — logic in trip module, not named engine |
| Identity Engine | **Partial** — auth lib, not extracted package |
| Location Engine | **Partial** — MapsPort (A1) |
| Analytics Engine | **Missing** — architect stub later |

---

## 6. Payments

Do not couple the product to PayFast.

Payment Service abstraction (A1) must remain the only path.  
Future providers: Yoco, Ozow, Stripe, PayPal, Apple Pay, Google Pay — without rewriting Journey/payment domain.

---

## 7. Vehicles & services

Vehicle categories and service types are matrixed (A2).  
Food / Parcel / Commerce definitions are reserved; **UI must not expose them as live** until feature flags / `ServiceOffering.isLive` say so.

---

## 8. Journey Engine

Do not hardcode ride-only workflows as the platform shape.

Every customer request is a **Journey**: service type, status/phase, assignees, vehicle, ETA, timeline, route, payment, notifications, completion.

### Ride timeline (product language)

Requested → Driver assigned → En route → Arrived → Started → In progress → Completed → Payment → Rate  

### Food timeline (architect now; ship later)

Restaurant accepted → Preparing → Driver assigned → Arrived at restaurant → Collected → On the way → Arriving → Delivered → Rate  

### Parcel timeline (architect now; ship later)

Pickup requested → Courier assigned → Collected → In transit → Arriving → Delivered → Proof of delivery  

---

## 9. SafeJourney™

Safety is a core competitive advantage and a **signature product name**.

Every ride should support:

- Live trip sharing  
- Driver photo  
- Vehicle info + registration  
- Driver rating  
- Live GPS + ETA  
- Emergency assistance patterns (honest: contact + emergency services — we do not claim we are a response agency)  
- Trusted contacts  

**Parent / family booking:** Parents may book for children; trusted family receive driver/vehicle details, live journey, ETA, notifications, completion.

Parts exist today and **SJ1 productises** them: branded SafeJourney™, trusted contacts, family booking hooks, enriched share, notify fan-out — see [SJ1-SAFEJOURNEY.md](./SJ1-SAFEJOURNEY.md).

---

## 10. UX rules

One purpose per page · fewer clicks · fewer forms · fewer decisions · hide complexity · large touch targets · purposeful motion.

---

## 11. MVP vs future

### MVP (must be excellent)

Ride · driver/customer registration · live tracking · SafeJourney · payments · ratings · history · admin  

### Architect now — do not release as live product

Food · Parcel · Business accounts · subscriptions · loyalty · marketplace · restaurant/merchant portals  

### Feature flags

Future products exist behind flags / `ServiceOffering.isLive`.  
Architecture supports them immediately. UI exposes them only when released.

---

## 12. Website objective

Only two conversions:

1. **Book a Ride**  
2. **Become a Driver**  

Everything else builds trust.

---

## 13. Long-term vision

South Africa’s most trusted local mobility ecosystem — recognised as modern, safe, premium, community-focused, technology-driven, reliable.

---

## 14. Execution rule (current)

Do **not** continue random UI improvements.  
Do **not** start A4 until the gap analysis below is accepted and blocking packages (if any) are authorised.

Review → identify weaknesses → recommend → refactor only what alignment requires → then authorised packages.

---

*End of Product & Architecture Directive v1.0*
