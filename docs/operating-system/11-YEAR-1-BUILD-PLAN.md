# 11 — Year-1 Build Plan

**Product:** MitchellsCAB  
**Version:** 1.0  
**Status:** Source of truth — **founder-approved 2026-08-02**  
**Geography:** Company OS §12 Year 1 only  
**Depends on:** Docs 01–10 (founder-approved 2026-08-02)

---

## 1. Purpose of this plan

Turn approved philosophy into **ordered, authorised work**.

This document answers:

1. What may we truthfully claim today?  
2. What is public stance on Food / Parcel / Business?  
3. What is the MVP ride experience for Mitchells Plain?  
4. What work packages may engineering execute — and in what order?

**Rule:** No UI redesign or feature work outside an authorised package below.

The prototype remains reference-only until packages are executed against Brand Bible + Design System + Product/UX principles.

---

## 2. Year-1 north star

**Own trust in Mitchells Plain, then expand community-by-community into greater Cape Town.**

| Horizon | Goal |
|---------|------|
| Y1-A | Mitchells Plain Ride MVP — real, fair, calm |
| Y1-B | Adjacent Cape Flats communities (ops + product ready) |
| Y1-C | Greater Cape Town metro where supply and trust allow |

**Website conversions (unchanged):** Book a Ride · Become a Driver  
**Public geography language:** Only name communities that are live.

---

## 3. Claims audit (truth vs prototype)

Marketing may only claim what operations + product actually deliver.  
Align **down** (soften copy) or **up** (ship capability) — never leave a gap.

| Claim (prototype / intent) | Prototype reality (approx.) | Year-1 rule |
|----------------------------|-----------------------------|-------------|
| Driver verification (licence, PDP, vehicle docs + admin approve) | Document upload + admin approval path exists | **KEEP** — must stay mandatory before online |
| “Background checks” | Vague; not a defined operational process | **REMOVE / REWRITE** until a real process exists and is counsel-safe |
| Live ride tracking | Map + status UX exists experimentally | **KEEP** only if trip map/status is reliable in MVP packages |
| Emergency contact | Form / contact patterns exist | **KEEP** as “save an emergency contact” — not “we dispatch emergency services” |
| Trip sharing | Share action exists | **KEEP** if share works (native share / link); else soften until fixed |
| Support / help | Support surfaces exist | **KEEP** only with a staffed channel and response expectation |
| Cash + PayFast | Both paths exist; PayFast may simulate when unconfigured | **KEEP** — production PayFast must be configured before public launch |
| Drivers keep 90% | Commission model in product intent | **KEEP** — must match ledger behaviour exactly |
| Food / Parcel / Business “products” | Coming-soon pages | See §4 — not live products |
| Cape Town / Western Cape / national coverage | Expansion plan only | **DO NOT CLAIM** until live |

### Safety page rewrite mandate (Package M1)

Replace overclaims with operable language. Example direction:

- ✅ “Licence, PDP and vehicle documents reviewed before drivers go online.”  
- ❌ “Background checks” (unless process defined + approved).  
- ✅ “Follow your trip live while it’s in progress.”  
- ✅ “Save an emergency contact and reach support from the app.”  
- ❌ Implied guaranteed personal safety.

---

## 4. Public stance — Food / Parcel / Business

**Decision (locked for Year 1):**

| Option | Choice |
|--------|--------|
| Full product pages competing with Ride | **No** |
| Hidden completely | Allowed if Home stays cleaner |
| **Restrained roadmap** | **Yes — default** |

**Restrained roadmap means:**

- Home: Ride is the only live service. Other verticals appear as a single short “What’s next” line or omitted.  
- Dedicated `/food`, `/parcel`, `/business` pages: either removed from primary nav or kept as honest “Coming later — same platform” with CTAs back to **Book** / **Drive** only.  
- No “Order now,” no fake menus, no equal-weight service cards.

Architecture and Product docs still design for these verticals. Marketing does not pretend they are live.

---

## 5. MVP ride experience (Mitchells Plain)

### 5.1 Definition of done — Rider

A first-time rider in Mitchells Plain can:

1. Create an account / log in  
2. Set pickup and destination (places that make sense locally)  
3. See a clear fare **before** confirm  
4. Confirm the ride  
5. See human status while waiting and during the trip  
6. See driver / vehicle identity when assigned  
7. Track the trip calmly on a map  
8. Complete, pay (**cash** or **PayFast**), and optionally rate  
9. Reach Help and use emergency contact / share when needed  
10. Cancel with a clear reason when appropriate  

**One primary job on Book:** create a ride.  
**One primary job on active trip:** understand what happens next.

### 5.2 Definition of done — Driver

A verified driver can:

1. Apply and upload required documents  
2. Wait for admin approval (cannot go online until approved)  
3. Go online / offline obviously  
4. Receive an offer that is scannable in seconds  
5. Accept / decline within timeout  
6. Navigate (Maps / Waze deep links)  
7. Progress trip states honestly  
8. Complete and see earnings (90% visible, 10% platform clear)  
9. Access Help  

### 5.3 Definition of done — Admin / Ops

1. Approve / reject drivers with document review  
2. See trips and intervene on exceptions  
3. Handle support tickets  
4. Configure Mitchells Plain community policy without redeploying for every fare tweak (target; interim config acceptable if documented)

### 5.4 Explicitly out of MVP (Year-1-A)

- Native apps  
- Multi-city live coverage  
- Surge pricing theatre  
- Food / Parcel / Business fulfilment  
- Chat polish as a launch blocker  
- Competitor feature parity projects  
- Marketing spectacle beyond trust → Book / Drive  

### 5.5 Success metrics (Year-1-A)

| Metric | Why |
|--------|-----|
| Ride completion rate | Trust in the loop |
| Cancel rate + reasons | Friction truth |
| Time-to-match | Supply health |
| Repeat ride within 7/30 days | Habit / trust |
| Support tickets per 100 trips | Product clarity |
| Driver withdrawal / earnings clarity issues | Fairness |

---

## 6. Authorised work packages

Execute **in order** unless founder re-sequences in writing.  
Each package ends with a short checklist against Product + UX + Legal claims.

### Phase 0 — Freeze & truth (docs / copy only)

| ID | Package | Outcome | Status |
|----|---------|---------|--------|
| **G1** | Claims freeze | Safety + Home FAQ + About language audited; overclaims listed + softened | **Complete 2026-08-02** — see [G1-CLAIMS-FREEZE.md](./G1-CLAIMS-FREEZE.md) |
| **G2** | Vertical stance applied in IA | Nav and Home reflect Ride-first + restrained roadmap | **Complete 2026-08-02** — see [G2-VERTICAL-STANCE.md](./G2-VERTICAL-STANCE.md) |
| **G3** | Brand asset intake | Official logo received → Brand Bible usage rules updated (no UI until B1) | **Complete 2026-08-03** — interim logo shipped · [G3-BRAND-ASSET-INTAKE.md](./G3-BRAND-ASSET-INTAKE.md) |

### Phase 1 — Product integrity (Ride loop)

| ID | Package | Outcome | Status |
|----|---------|---------|--------|
| **P1** | Rider loop harden | Book → fare → confirm → track → pay → rate works end-to-end in Mitchells Plain | **Complete 2026-08-02** — see [P1-RIDER-LOOP.md](./P1-RIDER-LOOP.md) |
| **P2** | Driver loop harden | Docs → approve → online → offer → navigate → complete → earnings clear | **Complete 2026-08-02** — see [P2-DRIVER-LOOP.md](./P2-DRIVER-LOOP.md) |
| **P3** | Trust primitives | Verification gate enforced; cancel reasons; share + emergency contact honest UX | **Complete 2026-08-02** — see [P3-TRUST-PRIMITIVES.md](./P3-TRUST-PRIMITIVES.md) |
| **P4** | Payments production | Cash path solid; PayFast configured + webhook truth; no silent “fake paid” in prod | **Complete 2026-08-02** — see [P4-PAYMENTS.md](./P4-PAYMENTS.md) |
| **P5** | Admin / ops minimum | Approvals, trip visibility, support triage usable daily | **Complete 2026-08-02** — see [P5-ADMIN-OPS.md](./P5-ADMIN-OPS.md) |

### Phase 2 — Brand-aligned surfaces (authorised UI)

Only after Phase 1 is stable enough to demo without apology.

| ID | Package | Outcome | Status |
|----|---------|---------|--------|
| **B1** | Design tokens lock | Matte black / white / silver / mustard; Sora + Inter; yellow = actions; blue = maps only | **Complete 2026-08-02** — see [B1-DESIGN-TOKENS.md](./B1-DESIGN-TOKENS.md) |
| **B2** | Marketing slim | Home answers one question; two CTAs; cut sections that fail the gate; verticals restrained | **Complete 2026-08-02** — [B2-MARKETING-SLIM.md](./B2-MARKETING-SLIM.md) |
| **B3** | Safety & Drive truth | Pages rewritten to operable claims; Drive converts to apply | **Complete 2026-08-02** — [B3-SAFETY-DRIVE-TRUTH.md](./B3-SAFETY-DRIVE-TRUTH.md) |
| **B4** | In-app shell consistency | Rider / driver / admin share design language — foyer matches rooms | **Complete 2026-08-02** — [B4-IN-APP-SHELL.md](./B4-IN-APP-SHELL.md) |

### Phase 3 — Cape Town readiness (Y1-B / Y1-C prep)

| ID | Package | Outcome |
|----|---------|---------|
| **X1** | Multi-community model | Communities as first-class; Mitchells Plain + next community config | **Complete 2026-08-02** — [X1-MULTI-COMMUNITY.md](./X1-MULTI-COMMUNITY.md) |
| **X2** | City-launch checklist | Supply, verification, support, claims language per community | **Complete 2026-08-03** — [X2-CITY-LAUNCH-CHECKLIST.md](./X2-CITY-LAUNCH-CHECKLIST.md) |
| **X3** | Next community pilot | Only when Y1-A metrics are healthy | **Complete 2026-08-03** — Athlone LIVE pilot · [X3-NEXT-COMMUNITY-PILOT.md](./X3-NEXT-COMMUNITY-PILOT.md) |

### Phase 4 — Founder-directed depth (post A4 / X3)

| ID | Package | Outcome | Status |
|----|---------|---------|--------|
| **A5** | Ops finance & driver account | Admin Financials series · driver daily earnings chart · driver Settings (profile + password) | **Complete 2026-08-03** — [A5-OPS-FINANCE-ACCOUNT.md](./A5-OPS-FINANCE-ACCOUNT.md) |
| **B5** | Type system refresh | Satoshi display + Geist Sans body + Geist Mono | **Complete 2026-08-03** — [B5-TYPE-SYSTEM.md](./B5-TYPE-SYSTEM.md) |
| **B6** | Home cinema | Phone-dominant hero · real ride mock · scroll chapters · inspire copy | **Complete 2026-08-03** — [B6-HOME-CINEMA.md](./B6-HOME-CINEMA.md) |
| **B7** | Rider live trip chrome | Map-first `/customer/trips/[id]` matching B6 phone mock | **Complete 2026-08-03** — [B7-RIDER-LIVE-CHROME.md](./B7-RIDER-LIVE-CHROME.md) |
| **B8** | Company & story surface | VUUSH-class footer · Leadership · Impact · Safety/kids · Parcel story | **Complete 2026-08-03** — [B8-COMPANY-STORY-SURFACE.md](./B8-COMPANY-STORY-SURFACE.md) |
| **L1** | Location Engine | Google Places primary · recent/saved · GPS · auto route/ETA/fare · multi-key | **Complete 2026-08-04** — [L1-LOCATION-ENGINE.md](./L1-LOCATION-ENGINE.md) |
| **Y1A** | Mitchells Plain ride demo day | Dispatch refresh · cash escape · admin settle · demo UX | **Complete 2026-08-03** — [Y1A-RIDE-DEMO-DAY.md](./Y1A-RIDE-DEMO-DAY.md) |

---

## 7. Recommended first execution slice

**In progress:** `G1`–`P5` + `B1`–`B8` + `A0`–`A5` + `F1` + `I1` + `SJ1` + `X1`–`X3` + **Y1A** complete.

Do **not** start with another full marketing redesign.

---

## 8. Home conversion diagram (target)

```text
[ Trust signal: who we are ]
            ↓
[ One promise: local mobility you can trust ]
            ↓
     ┌──────┴──────┐
     ↓             ↓
 Book a Ride   Become a Driver
     ↓             ↓
 Rider loop    Driver apply
```

Everything else on Home is optional scaffolding for that fork.  
If it doesn’t feed trust or that fork — cut it.

---

## 9. Engineering constraints (Year 1)

From Architecture + Engineering Standards:

- Modular monolith; community-scoped data  
- Server-side fares and commission only  
- Idempotent payment and job transitions  
- Explicit trip state machine  
- Prototype code may be refactored toward kernels — do not grow accidental taxi-only forks  
- No new vertical fulfilment modules in Year-1-A public product  

---

## 10. Approval gate

| Item | Owner | Status |
|------|-------|--------|
| Docs 01–10 | Founder | Approved 2026-08-02 |
| This Year-1 Build Plan | Founder | **Approved 2026-08-02** |
| First execution slice (G1→P5) | Founder | **G1–P5 complete** |
| Brand tokens (B1) | Founder | **B1 complete 2026-08-02** |
| Architecture upgrade (A0) + Journey Engine | Founder | **Approved 2026-08-02** — see [12-PLATFORM-ARCHITECTURE-UPGRADE.md](./12-PLATFORM-ARCHITECTURE-UPGRADE.md) |
| Domain ports (A1) | Founder | **A1 complete 2026-08-02** |
| Journey schema (A2) | Founder | **A2 complete 2026-08-02** |
| Monorepo extract (A3) | Founder | **A3 complete 2026-08-02** |
| Product Directive (doc 13) | Founder | **Approved 2026-08-02** (`1`) — F1+I1+A4 done |
| F1 Feature flags | Eng | **Complete 2026-08-02** — [F1-FEATURE-FLAGS.md](./F1-FEATURE-FLAGS.md) |
| I1 Identity Bearer | Eng | **Complete 2026-08-02** — [I1-IDENTITY.md](./I1-IDENTITY.md) |
| A4 Expo shells | Eng | **Complete 2026-08-02** — [A4-EXPO-SHELLS.md](./A4-EXPO-SHELLS.md) |
| A5 Ops finance & driver account | Founder | **Complete 2026-08-03** — [A5-OPS-FINANCE-ACCOUNT.md](./A5-OPS-FINANCE-ACCOUNT.md) |
| SJ1 SafeJourney™ | Eng | **Complete 2026-08-02** — [SJ1-SAFEJOURNEY.md](./SJ1-SAFEJOURNEY.md) |
| B2 Marketing slim | Eng | **Complete 2026-08-02** — [B2-MARKETING-SLIM.md](./B2-MARKETING-SLIM.md) |
| B3 Safety & Drive truth | Eng | **Complete 2026-08-02** — [B3-SAFETY-DRIVE-TRUTH.md](./B3-SAFETY-DRIVE-TRUTH.md) |
| B4 In-app shell | Eng | **Complete 2026-08-02** — [B4-IN-APP-SHELL.md](./B4-IN-APP-SHELL.md) |
| B5 Type system (Satoshi + Geist) | Founder | **Complete 2026-08-03** — [B5-TYPE-SYSTEM.md](./B5-TYPE-SYSTEM.md) |
| B6 Home cinema | Founder | **Complete 2026-08-03** — [B6-HOME-CINEMA.md](./B6-HOME-CINEMA.md) |
| B7 Rider live trip chrome | Founder | **Complete 2026-08-03** — [B7-RIDER-LIVE-CHROME.md](./B7-RIDER-LIVE-CHROME.md) |
| B8 Company & story surface | Founder | **Complete 2026-08-03** — [B8-COMPANY-STORY-SURFACE.md](./B8-COMPANY-STORY-SURFACE.md) |
| Y1A Ride demo day | Founder | **Complete 2026-08-03** — [Y1A-RIDE-DEMO-DAY.md](./Y1A-RIDE-DEMO-DAY.md) |

Upon approval of this document:

- Implementation may proceed **only** on authorised packages above.  
- Unsolicited redesign PRs are out of process.  
- Claim changes require Legal/Product alignment (§3).

**Approval recorded:** Founder confirmed “APROVE YEAR ONE PLAN” on 2026-08-02.  
**G1 recorded:** Founder confirmed “START G1” on 2026-08-02 — claims freeze complete.  
**G2 recorded:** Founder confirmed “START G2” on 2026-08-02 — Ride-first vertical stance complete.  
**P1 recorded:** Founder confirmed “START P1” on 2026-08-02 — rider loop harden complete.  
**P2 recorded:** Founder confirmed “START P2” on 2026-08-02 — driver loop harden complete.  
**P3 recorded:** Founder confirmed “START P3” on 2026-08-02 — trust primitives complete.  
**P4 recorded:** Founder confirmed “START P4” on 2026-08-02 — payments production complete.  
**P5 recorded:** Founder confirmed “START P5” / “STRT5 5” on 2026-08-02 — admin/ops minimum complete.  
**B1 recorded:** Founder confirmed “START B1” on 2026-08-02 — design tokens lock complete.  
**A0 recorded:** Founder confirmed “approve” on 2026-08-02 — Platform Architecture Upgrade + Journey Engine (doc 12).  
**A1 recorded:** Founder confirmed “start a1” on 2026-08-02 — domain ports + thin API complete.  
**A2 recorded:** Founder confirmed “start a2” on 2026-08-02 — Journey schema + matrix complete.  
**A3 recorded:** Founder confirmed “start a3” on 2026-08-02 — monorepo extract complete.  
**Directive recorded:** Founder issued Product & Architecture Directive on 2026-08-02.  
**Directive approved:** Founder confirmed “1” on 2026-08-02. **F1 + I1 + A4 + SJ1 complete.**  
**A5 recorded:** Founder confirmed “start a5” on 2026-08-03 — ops finance & driver account complete.  
**B5 recorded:** Founder confirmed type option “1” (Satoshi + Geist) on 2026-08-03 — type system refresh complete.  
**B6 recorded:** Founder confirmed “start b6” on 2026-08-03 — home cinema complete.
**B7 recorded:** Founder confirmed “approve” (START B7) on 2026-08-03 — rider live trip chrome complete.
**B8 recorded:** Founder confirmed “start b8” on 2026-08-03 — company & story surface complete (kids under Safety).  
**Y1A recorded:** Founder confirmed “start y1a” on 2026-08-03 — Mitchells Plain ride demo day complete.

---

## 11. Change control

Amend package scope in writing.  
Bump version.  
Do not silently expand MVP mid-build.

---

*End of Year-1 Build Plan v1.0*
