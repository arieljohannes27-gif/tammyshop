# Gap Analysis — Directive v1.0 vs Current System

**Date:** 2026-08-02  
**Trigger:** Founder Product & Architecture Directive (doc 13)  
**Status:** Review complete — **A4 + SJ1 shipped**  
**Codebase snapshot:** G1–P5, B1, A0–A3 complete (monorepo + Journey + ports)

---

## 1. Executive verdict

The directive **matches** the philosophy already approved in docs 01–12.  
Much of the **platform spine** is already in place (Journey Engine, payment/maps/notify ports, monorepo, Ride loop, trust primitives).

The company is **not** blocked by “wrong vision.”  
It **was** blocked by incomplete signature product (SafeJourney™), missing feature-flag discipline, unfinished engine extraction, and no mobile clients. **F1, I1, A4, and SJ1 address those.**

**Do not start A4 until Identity (Bearer) and flags are ready** — otherwise Expo apps will re-hardcode web mistakes.

---

## 2. Alignment map (strong)

| Directive requirement | Current state |
|----------------------|---------------|
| Mobility platform, not taxi co. | Docs + G2 + Journey service types |
| First principles / 1M test | Docs 01, 04, SOURCE-OF-TRUTH |
| Matte / white / silver / mustard; blue = maps | B1 tokens locked |
| Sora + Inter | B1 |
| API-first · logic in services | Mostly — `/api/v1` + modules; some fat routes remain |
| Journey Engine | A2 — Ride definition live |
| Payment abstraction | A1 — PayFast adapter behind port |
| Vehicle × service matrix | A2 schema + policies |
| Monorepo for multi-client | A3 — `apps/website` + `packages/*` |
| Website two CTAs | **B2 done** — Home slimmed to brand + promise + Book / Drive |
| Share + emergency + tracking | P3 — exists, not yet branded SafeJourney™ |

---

## 3. Weaknesses (prioritised)

### P0 — Block A4 if unaddressed

| # | Weakness | Why it matters |
|---|----------|----------------|
| W1 | **No Bearer token Identity path for mobile** | **Resolved (I1)** — Bearer + cookie, same JWT |
| W2 | **Feature flags incomplete** | `ServiceOffering.isLive` exists in DB; no single app flag module; marketing pages still present Food/Parcel as pages (restrained but not flag-gated) |
| W3 | **SafeJourney™ not productised** | **Resolved (SJ1)** — brand, trusted contacts, parent booking, share enrichment, notify fan-out |

### P1 — Fix before scaling product surface

| # | Weakness | Why it matters |
|---|----------|----------------|
| W4 | **Dispatch / Identity / Analytics not named engines** | Logic scattered; harder for multi-service Journey plugins |
| W5 | **Food/Parcel timelines only in docs** | Directive requires definitions architected now — code has `null` definitions |
| W6 | **Fat route handlers remain** | Business rules still leak into HTTP layer (ratings thinned; others not) |
| W7 | **Realtime underused** | Polling trip pages; Supabase Realtime not wired for live journey UX |
| W8 | **Driver photo / vehicle photo in SafeJourney share** | **Addressed (SJ1)** — photo URLs when present; plate/colour/ETA always when assigned |

### P2 — Later (architect, don’t ship)

| # | Weakness | Note |
|---|----------|------|
| W9 | Edge Functions unused | Correct for now (monolith first) |
| W10 | Restaurant/Merchant portals absent | Intentional |
| W11 | Apple Pay / Google Pay / Yoco | PaymentPort ready; adapters later |
| W12 | README still TammyShop legacy | **Resolved** 2026-08 — README rewritten for MitchellsCAB monorepo (`restore/mitchellscab-identity`) |

---

## 4. Recommended packages (before / around A4)

| ID | Package | Purpose | Relation to A4 |
|----|---------|---------|----------------|
| **F1** | Feature flags | `@mitchellscab/config` flags + gate marketing/API live services | **Before A4** |
| **I1** | Identity for clients | Bearer session for mobile + shared auth package | **Before A4** |
| **SJ1** | SafeJourney™ MVP | Brand + trusted contacts + parent booking hooks + share enrichment + notify fan-out | Before or parallel B2; **before national marketing claims** |
| **J2** | Journey stubs | Food + Parcel typed definitions (not live) + timeline enums | Before Food/Parcel UI |
| **D1** | Dispatch Engine extract | Named module from trip offer matching | Before multi-vehicle density |
| **A4** | Expo shells | Customer + driver apps on same API | After F1 + I1 |
| **B2** | Marketing slim | Home → two CTAs only | After or parallel SJ1 |

**Do not authorise:** random marketing redesign, Food live UI, competitor-parity feature dumps.

---

## 5. Refactors done under this review

| Change | Why |
|--------|-----|
| Doc 13 recorded as Product & Architecture Directive | Single north-star for this prompt |
| This gap analysis | Explicit weaknesses + sequence |
| Minimal feature-flag module in `@mitchellscab/config` | Directive: “architect flags now” |
| Catalogue respects flags + `ServiceOffering.isLive` | UI/API won’t invent live verticals |

No marketing page redesign. No A4 scaffold in this pass.

---

## 6. SafeJourney™ — definition of done (for SJ1)

When authorised, SJ1 should deliver:

1. Product name **SafeJourney** in rider trip + safety surfaces (honest claims only)  
2. Trusted contacts (N ≥ 1, not only one emergency field)  
3. Optional “booking for someone else” / child passenger flag on Ride journey  
4. Share page shows driver photo (when available), vehicle plate/colour, live status, ETA  
5. Notify trusted contacts on: assigned, arrived, completed (via NotifyPort)  
6. Legal-safe copy: we facilitate contact and sharing — we are not emergency services  

---

## 7. Decision gate for founder

| Command | Effect | Status |
|---------|--------|--------|
| `APPROVE DIRECTIVE` / `1` | Doc 13 confirmed; gap analysis accepted | **Done 2026-08-02** |
| `START F1` | Feature flags package | **Done 2026-08-02** — [F1-FEATURE-FLAGS.md](./F1-FEATURE-FLAGS.md) |
| `START I1` | Identity Bearer for mobile | **Done 2026-08-02** — [I1-IDENTITY.md](./I1-IDENTITY.md) |
| `START SJ1` | SafeJourney™ MVP | **Done 2026-08-02** — [SJ1-SAFEJOURNEY.md](./SJ1-SAFEJOURNEY.md) |
| `START A4` | Expo shells (after F1+I1) | **Done 2026-08-02** — [A4-EXPO-SHELLS.md](./A4-EXPO-SHELLS.md) |
| `START A5` | Ops finance + driver account | **Done 2026-08-03** — [A5-OPS-FINANCE-ACCOUNT.md](./A5-OPS-FINANCE-ACCOUNT.md) |
| `START X1` | Multi-community model | **Done 2026-08-02** — [X1-MULTI-COMMUNITY.md](./X1-MULTI-COMMUNITY.md) |
| `START X2` | City-launch checklist | **Done 2026-08-03** — [X2-CITY-LAUNCH-CHECKLIST.md](./X2-CITY-LAUNCH-CHECKLIST.md) |
| `START X3` | Next community pilot (Athlone) | **Done 2026-08-03** — [X3-NEXT-COMMUNITY-PILOT.md](./X3-NEXT-COMMUNITY-PILOT.md) |
| `START G3` | Brand asset intake (interim logo) | **Done 2026-08-03** — [G3-BRAND-ASSET-INTAKE.md](./G3-BRAND-ASSET-INTAKE.md) |
| PayFast launch | Ops keys + health gate | **Runbook ready** — [PF-PAYFAST-LAUNCH.md](./PF-PAYFAST-LAUNCH.md) (awaiting merchant keys on Vercel) |

Recommended next: paste PayFast keys on Vercel and confirm `productionSafe`, or Y1-A / graduate Athlone / new READY.

---

*End of gap analysis*
