# DS2 — MitchellsCAB Mobility Product Design Architecture

**Status:** ✅ Founder-approved 2026-08-06 (`APPROVE DS2`) — authorised for design-led UI slices  
**Role of this doc:** Product / UX / systems design — implementation proceeds in FSE-gated slices  
**Aligns with:** [02 Brand Bible](./02-BRAND-BIBLE.md) · [03 Design System](./03-DESIGN-SYSTEM.md) · [05 UX Principles](./05-UX-PRINCIPLES.md) · [L1 Location Engine](./L1-LOCATION-ENGINE.md)  
**Rule:** Before any feature ships UI, ask: *Does this make the experience faster, safer, or easier?* If no — do not build it.

**Implementation order (approved):** Customer book spine → Driver cockpit → Dispatch → Admin.

---

## 0. Positioning (non-negotiable)

MitchellsCAB is **not a taxi company**.  
It is a **mobility technology company** that provides rides (and later food/parcel) to communities.

Every surface must communicate: **Speed · Trust · Movement · Clarity · Simplicity · Confidence**

Every screen must feel: **Fast · Premium · Intelligent · Professional · Friendly**  
Never cluttered. Never childish. Never “local app energy.”

**Familiar ≠ copy.** Riders and drivers who know Uber, Bolt, or inDrive should feel instantly competent. The *patterns* are familiar; the *brand, trust model, and community posture* are MitchellsCAB.

---

## 1. Why Uber / Bolt / inDrive work (principles only)

| What they nail | Principle to borrow | What we do *not* copy |
|----------------|---------------------|------------------------|
| Map is the product | Primary canvas is place + movement, not forms | Their colours, logos, copy, layout clones |
| One job per moment | Book · Match · Track · Pay — sequenced, not multiplexed | Feature sprawl on the home screen |
| Thumb economics | Large primary CTA, bottom sheet, one-handed reach | Tiny icon forests |
| Status is the UI | Human-language state always visible (“Driver 4 min away”) | Raw enums, jargon |
| Money is calm | Fare / earnings always readable before commit | Surprise fees, dark patterns |
| Driver as operator | Online toggle + earnings + request cards = business cockpit | Treating drivers as disposable UI |
| Progressive disclosure | Advanced options hidden until needed | Settings dumps on first open |
| Trust loops | Ratings, photos, vehicle, share trip, support | Fake social proof |

**MitchellsCAB differentiators (original):**

1. **Community-first trust** — local identity, fairness (driver economics), SafeJourney™ as a first-class product pillar  
2. **Mustard / ink / paper system** — technology brand, not neon marketplace  
3. **Honest status language** — South African plain English  
4. **Incentive engine as celebration, not spam** — bonuses appear when demand is real  
5. **Location Engine abstraction** — Google Maps is V1 provider, not the product identity  

---

## 2. Design philosophy (platform-wide)

### 2.1 Cognitive load rule

Every interaction must require **as little thinking as possible**.

- Default the next best action  
- One primary button per view  
- Secondary actions quiet (text / ghost)  
- Empty states teach the next step, not apologise  

### 2.2 Hierarchy rule

The user always knows:

1. **Where they are** (surface + trip phase)  
2. **What is happening** (live status + map)  
3. **What to do next** (one obvious CTA)  

### 2.3 Pixel purpose rule

If an element does not increase **speed, safety, or ease** — remove it.

### 2.4 Feeling targets

| Feeling | Design move |
|---------|-------------|
| Speed | Instant feedback, optimistic UI, skeleton sparingly, ETA always visible |
| Trust | Driver photo, plate, vehicle, fare lock, share trip, support one tap away |
| Movement | Map-forward, route mustard, live blue only for location |
| Clarity | Tabular numbers, short labels, no competing headlines |
| Confidence | Soft shadows, consistent radius, no bounce theatre |

---

## 3. Design language (extends Doc 03)

Already locked (do not reinvent):

| Token | Role |
|-------|------|
| Ink `#111111` | Structure, text |
| Paper `#FFFFFF` | Canvas |
| Silver `#F5F5F7` | Bands / secondary |
| Mustard `#FFC72C` | Primary action, route, live badge |
| Map blue `#2D9CFF` | Live location / map clarity only |
| Silver grey text `#6E6E73` | Secondary |

**Buttons:** rounded (~18px), soft, Apple-grade press (scale ~0.98), mustard primary / ink secondary / ghost tertiary.  
**Cards:** ~22px radius, soft single shadow, large touch targets (≥44–56px).  
**Icons:** Lucide-class professional strokes — never emoji icons.  
**Type:** Geometric / modern sans — Satoshi (display) + Geist (UI) — technology, not editorial grocery.  
**Motion:** 150–220ms ease-out; shared-element calm; **no excessive bounce**.  
**Dark mode:** token-ready (ink/paper invert) — implement when surfaces are stable.

---

## 4. Platform products (one company, five surfaces)

```
┌─────────────────────────────────────────────────────────┐
│                 MitchellsCAB Design System                 │
│   Tokens · Type · Motion · Icons · Components · Auth UX   │
└─────────────────────────────────────────────────────────┘
         │            │            │            │
    Customer      Driver      Dispatch       Admin
      App          App       Dashboard     Dashboard
         │            │            │            │
         └────────────┴──── Location Engine ────┘
                         (Maps V1 = Google)
```

| Product | Primary user | Primary job |
|---------|--------------|-------------|
| **Customer App** | Rider | Get somewhere safely with zero confusion |
| **Driver App** | Driver-operator | Run a shift: online → request → navigate → earn |
| **Dispatch** | Ops | See the city, intervene when humans must |
| **Admin** | Company | Govern trust, money, rules, growth |
| **Design System** | Engineering + Design | One language everywhere |

**Shared (never duplicate):** buttons, cards, inputs, sheets, typography, colour, icons, motion, auth chrome, map chrome, money formatting, status chips.

---

## 5. Customer App — product architecture

### 5.1 Mental model (effortless loop)

```
Open → Where to? → Confirm fare → Match → Track → Arrive → Pay → Rate
```

Everything else is progressive disclosure around this spine.

### 5.2 Feature map (prioritised by FSE — Faster / Safer / Easier)

| Capability | FSE | Notes |
|------------|-----|-------|
| Account / login | E | Email + phone; Google / Apple Sign-In as friction killers |
| Book ride | F/E | Map + search + one CTA |
| Multi-stop | E | Advanced; hide behind “Add stop” |
| Schedule ride | E | Secondary entry; don’t pollute Now booking |
| Saved places / recents | F | Home, Work, school — one tap |
| Fare estimate | T/E | Locked before request |
| Live tracking + ETA + route | F/T | Map is the screen |
| Driver + vehicle profile | T | Photo, name, plate, rating, vehicle |
| SafeJourney™ | S | Share live trip, emergency contact — first-class, not buried |
| PayFast / Cash / future wallet | E | Choose once; remember preference |
| Trip history / receipts | E | Searchable, calm |
| Support / notifications / promos / referrals | E | Secondary hub |
| Ratings | T | After trip only |
| Favourite drivers | Future | Do not block V1 |
| Dark mode | E | Token-ready |

### 5.3 Key screens (IA — design contracts, not mock dumps)

1. **Home / Book** — Map full-bleed; bottom sheet: destination field → confirm card (fare, ETA, payment) → **Book**  
2. **Matching** — Calm waiting; cancel available; no fake theatre  
3. **On trip** — Map + driver card + SafeJourney share + call/message  
4. **Arrival / Pay** — Amount clear; PayFast or Cash; receipt  
5. **Activity** — Trips list  
6. **Account** — Places, payments, SafeJourney, support, settings  

**Anti-patterns:** dashboard of widgets; promo carousels blocking book; more than one mustard CTA.

---

## 6. Driver App — product architecture

### 6.1 Mental model (the business cockpit)

On open, the driver **instantly** sees:

| Question | UI answer |
|----------|-----------|
| Am I online? | Large online toggle (one thumb) |
| What have I earned? | Today’s earnings hero number |
| How’s my area? | Demand / heatmap hint (simple) |
| How am I performing? | Rating · Acceptance · Completion · Online time |
| What’s next? | Idle map **or** request card |

### 6.2 Dashboard modules (priority)

**Always visible (above the fold):** Online toggle · Today earnings · Online state  
**Glance row:** Trips today · Rating · Acceptance · Completion  
**Period switcher:** Today / Yesterday / Week / Month / Lifetime  
**Identity:** Photo · Level/rank · Bio snippet · Vehicle thumb · PDP / licence expiry alerts  
**Incentives:** Active bonuses only (intelligent engine — see §6.5)  
**Documents:** Status chips → detail  

### 6.3 Ride request card (safe-driving first)

Must show, large and glanceable:

- Pickup address (primary)  
- Dropoff summary  
- Pickup distance · Trip distance  
- Estimated earnings  
- Passenger rating  
- Trip type / ride class  
- Countdown  
- **Accept** (mustard, huge) · **Decline** (quiet)  

Minimal animation. No map fiddling required to accept. Designed for a glance at a red light — not a novel.

### 6.4 Trip screen

- Navigation-forward (Google Maps / Waze launch)  
- Timeline: Pickup → Onboard → En route → Destination → Complete  
- Call / message passenger  
- Share ETA · SafeJourney indicator  
- Destination always readable  

### 6.5 Incentive engine (product rules)

Bonuses appear **when demand > supply** (or scheduled peaks), not as permanent noise.

Examples (content, not hard-coded forever):  
Complete 10 trips → R300 · 25 trips → R1000 · Peak / weekend / airport / rain  

Dashboard **celebrates** completion (calm confetti-free success state) — never gamifies recklessly while driving.

### 6.6 Lost & Found

Post-trip only: left item · found item · returned · support reference.  
Reduces dispute friction; builds trust.

### 6.7 Anti-patterns

- Chatty home with 12 cards  
- Tiny online toggle  
- Request UI that requires reading paragraphs  
- Earnings hidden behind three taps  

---

## 7. Dispatch Dashboard — product architecture

**Desktop-first. Ops-grade. Map is the desk.**

| Zone | Purpose |
|------|---------|
| **Live map** | Drivers online/offline, busy zones, active trips |
| **Trip queue** | Waiting / assigned / at risk |
| **Manual dispatch** | Human override when auto fails |
| **Messaging** | Driver / customer when needed |
| **Emergency** | Alerts surface immediately |
| **Lost property** | Linked to trip + driver + rider |
| **Replay / search** | Any trip, driver, customer |
| **Analytics strip** | Live counts — not a marketing dashboard |

Heat maps and system alerts are tools for **intervention**, not decoration.

---

## 8. Admin Dashboard — product architecture

**Govern the company, don’t roleplay the rider app.**

| Domain | Capabilities |
|--------|----------------|
| **KPIs** | Revenue, trips, commission, growth, live/cancelled, ratings |
| **People** | Drivers, customers, document & vehicle verification |
| **Money** | PayFast, future providers, withdrawals, reports |
| **Rules** | Pricing, surge, bonuses, promos |
| **Trust** | Support tickets, audit logs, roles/permissions |
| **Content** | CMS / notifications |
| **Platform** | Maps health, feature flags |

Visual language: same DS tokens, denser information density than consumer apps, still calm.

---

## 9. Shared Design System — build contract

### 9.1 Single source

| Layer | Location of truth |
|-------|-------------------|
| Tokens | `packages/design-tokens` + Doc 03 |
| Components | Shared UI package (extend existing; **do not fork per app**) |
| Auth UX | Shared patterns (login, OTP, session expiry) |
| Motion | Shared durations / easings |
| Icons | One set, one stroke |

### 9.2 Component inventory (minimum)

Button · IconButton · Input · PlaceField · Sheet · Card · ListRow · Avatar · StatusChip · Money · ETA · Timeline · Toggle · MapChrome · EmptyState · Toast  

**Rule:** Never duplicate styles across Customer / Driver / Web / Admin. Wrap platform primitives (RN / web) around the same tokens.

---

## 10. Location Engine (architecture)

All mapping features go through the **Location Engine** (see L1).

| Capability | Consumer apps call | Provider V1 |
|------------|--------------------|-------------|
| Autocomplete | `places.autocomplete` | Google |
| Geocode / reverse | `geocode.*` | Google |
| Route / ETA / distance / traffic | `routing.*` | Google |
| Live tracking | `tracking.*` | Google + our sockets |
| Share live trip | `share.create` | Our deep link + map |

**Future providers** swap at the adapter — apps do not rewrite.

Map chrome (mustard route, blue live dot) stays brand-owned regardless of provider.

---

## 11. Cross-cutting UX standards

1. **Money:** ZAR tabular, always show unit context (fare vs earnings)  
2. **Time:** Relative + clock (“4 min · 17:42”)  
3. **Failure:** Designed empty/error/offline  
4. **Accessibility:** Contrast on mustard+ink; focus rings; reduced motion respected  
5. **Safety while driving:** Driver request & navigation UIs prefer large type, high contrast, minimal chrome  
6. **Privacy:** Share-trip links expire; emergency contacts explicit  

---

## 12. Implementation gate (process)

This document is **design architecture**. It does **not** authorise random page generation.

| Step | Action |
|------|--------|
| 1 | Founder approves DS2 (this doc) |
| 2 | Prioritise vertical slices (e.g. Driver cockpit v1, Customer book spine v1) |
| 3 | Each slice: flows → wire contracts → DS components → then UI |
| 4 | Every ticket passes FSE: Faster / Safer / Easier |

**Explicit non-goals for the next design pass:** cloning Uber pixel layouts; building every Admin KPI before the book/drive spine is world-class; gamification that distracts drivers.

---

## 13. Success criteria (how we’ll know)

| Audience | Feels like… |
|----------|-------------|
| Rider | “I opened it and I was moving in under a minute.” |
| Driver | “This is my business dashboard — clear money, clear requests.” |
| Ops | “I can see the city and fix problems without hunting.” |
| Admin | “I can trust the numbers and the documents.” |
| Investor / community | “This is a technology company — not another taxi app.” |

---

**End of DS2.**  
Awaiting approval before any feature UI work derived from this architecture.
