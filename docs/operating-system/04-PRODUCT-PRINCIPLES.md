# 04 — Product Principles

**Product:** MitchellsCAB  
**Version:** 1.1  
**Status:** Source of truth — founder-approved 2026-08-02

---

## 1. Product definition

MitchellsCAB is a **mobility technology platform**.

**Ride hailing** is product zero.  
Food, parcel, business delivery, and community commerce are **planned verticals** on the same platform — modular, not bolted-on afterthoughts.

---

## 2. Product philosophy

| We prefer | Over |
|-----------|------|
| Simplicity | Features |
| Clarity | Cleverness |
| Speed | Decoration |
| Consistency | Novelty |
| Trust | Marketing |
| Quality | Quantity |
| Long-term thinking | Shortcuts |

---

## 3. Problem we solve (ride)

**Riders:** Uncertainty and friction getting around locally.  
**Drivers:** Unfair or opaque earnings and clunky tools.

**Our promise:** Safe, reliable, affordable local mobility with a calm experience and fair economics (drivers keep 90%).

---

## 4. Product principles (decision filters)

### P1 — Real problems only
Ship only what solves a named user problem. Competitor feature parity is not a reason.

### P2 — One primary job per surface
Each screen answers one question and offers one primary action.

### P3 — Fairness is a feature
Commission transparency and wallet clarity are product, not fine print.

### P4 — Trust is the roadmap
Verification, tracking, support, and clear status beat vanity growth features.

### P5 — Platform before vertical sprawl
Shared identity, community, payments, dispatch primitives, and support come before launching five half-built verticals.

### P6 — Scale test
Would this still be correct and operable at 1M users? If not, redesign the approach — don’t duct-tape it.

### P7 — Delete ruthlessly
If a feature doesn’t earn its cognitive cost, remove it.

---

## 5. Core loops

### Rider loop
Open → set places → see fare → confirm → track → arrive → pay → rate

### Driver loop
Approve → go online → receive offer → navigate → complete → earn → withdraw

Every product change must strengthen a loop step — or be rejected.

---

## 6. Vertical roadmap (product, not marketing)

| Vertical | Status intent | Shares |
|----------|---------------|--------|
| Ride | First live product | Full platform |
| Food delivery | Next | Identity, community, payments, courier profiles, tracking |
| Parcel | Parallel-capable | Same + package constraints |
| Business deliveries | Later | Accounts, invoicing, controls |
| Community commerce | Later | Marketplace layer on fulfilment |

**Vehicle types** (car, scooter, motorbike, later bicycle/van) are first-class entities with **independent eligibility and pricing** per service — not a single “driver” blob forever.

---

## 7. Explicit non-goals (near term)

- Inventory / POS / shop OS leftovers
- Feature cloning for press
- Native apps before web/PWA trust is excellent (unless strategy amends)
- Surge theatre before reliability
- Skipping communities on the geographic ladder for vanity coverage
- Marketing national coverage before it is operable

**Geographic expansion** is planned and approved in Company OS §12 (Mitchells Plain → Cape Town → Western Cape → greater SA over three years). Product must enable that ladder via multi-community kernels — it must **not** jump the ladder.

---

## 8. Success metrics (directional)

Prefer trust and completion metrics over vanity:

- Ride completion rate
- Cancellation rate + reasons
- Time-to-match
- Driver earnings clarity / withdrawal success
- Support tickets per 100 trips
- Repeat ride rate

---

## 9. Authorisation rule

No new product surface ships without:

1. Problem statement  
2. User  
3. Principle check (this doc)  
4. Architecture fit (doc 06)  
5. Explicit approval
