# DS3 — One Platform Design (Customer · Driver · Dispatch · Admin)

**Author role:** Senior product architecture (platform)  
**Date:** 2026-08-06  
**Status:** ✅ Founder-approved 2026-08-06 (`DS3 APPROVED`) — Phase 0 authorised  
**Rule:** Do not ship UI that fails Faster / Safer / Easier.  
**Builds on:** [DS2](./DS2-MOBILITY-PRODUCT-DESIGN.md) · [03 Design System](./03-DESIGN-SYSTEM.md) · [B1 Tokens](./B1-DESIGN-TOKENS.md) · [B5 Type](./B5-TYPE-SYSTEM.md)

---

## 0. Verdict (plain)

MitchellsCAB already has **one brand** (ink / paper / mustard) and **working ride loops**.  
It does **not** yet feel like **one company designed every app on the same day**.

| Surface | Reality today | Gap vs vision |
|---------|---------------|---------------|
| **Customer** | Strong book spine + live trip (DS2/B7) | Chrome still “app shell nav”; places/recents not as effortless as Uber; maps need Google key |
| **Driver** | Bottom nav + earnings + Academy (P6) | Missing operator KPIs (accept/complete rates, demand); request cards not full premium cockpit; PDF statements thin |
| **Dispatch** | Mission control on `/ops` (Phase 3) | Replay / finance payouts still Admin; SMS messaging not in-app |
| **Admin** | Queues + drivers + trips + money + promos | Not a full company OS — modules missing or not “config without code”; future products not stubbed as disabled tiles |
| **Design system** | Tokens + a few shared `ds/` pieces | Most screens still assemble raw `ui` + one-off layout — four apps drift |

**North star:** One **Platform Design System (PDS)** that all four apps import. Features grow; look and feel stay locked.

---

## 1. Why Uber / Bolt / Stripe / Apple / Linear feel effortless (borrow principles only)

| Principle | What it means for MitchellsCAB |
|-----------|--------------------------------|
| **Map is the product** | Customer + Driver + Dispatch primary canvas = place + movement |
| **One job per moment** | Book → Match → Track → Pay; never five headlines |
| **Thumb / eye economics** | Mobile: 56px mustard CTAs; Desktop dispatch: density without clutter |
| **Status is the UI** | Human English always: “Driver 4 min away”, not enums |
| **Money is calm** | Tabular fares / earnings before commit; mustard for action only |
| **Same kit everywhere** | One button, card, chip, sheet, table, chart — four apps, one DNA |
| **Progressive disclosure** | Advanced options behind “More”; power tools on desktop only |
| **Config over code** | Admin owns pricing, zones, modules; engineers ship engines once |

**We do not copy** their colours, logos, copy, or layout clones.  
**MitchellsCAB originals:** community trust, SafeJourney™, mustard/ink technology brand, fair driver economics, plain South African English.

---

## 2. Design language lock (one system)

### 2.1 Colour (already locked — enforce everywhere)

| Token | Hex | Use |
|-------|-----|-----|
| ink | `#111111` | Structure, text |
| paper | `#FFFFFF` | Surfaces |
| silver | `#F5F5F7` | Bands, secondary |
| mustard | `#FFC72C` | Primary actions, live, routes |
| map-blue | `#2D9CFF` | Maps + focus only |
| danger / success | existing | Destructive / confirm only |

Forbidden: purple themes, blue CTAs, neon glow stacks, cream+terracotta AI defaults.

### 2.2 Type

| Role | Face |
|------|------|
| Display | Satoshi |
| Body / UI | Geist Sans |
| Mono / plates | Geist Mono |
| Money / ETA | Tabular nums |

### 2.3 Space · radius · motion

| Token | Value |
|-------|-------|
| Space scale | 4 / 8 / 12 / 16 / 24 / 32 / 48 |
| Button radius | 18 |
| Card radius | 22 |
| Input radius | 16 |
| Map radius | 24 |
| Motion | 180–450ms ease `[0.22, 1, 0.36, 1]` — enter / state / map only; no bounce theatre |
| Icons | Lucide only, 1.75–2.25 stroke, ink |

### 2.4 Feeling words (every screen test)

Technology · Trust · Speed · Professionalism · Simplicity · Premium quality.

If a screen fails two of these — redesign before adding features.

---

## 3. Information architecture (target)

### 3.1 Customer (mobile-first)

```
Book (home)
 ├─ Map + pickup / destination
 ├─ Recents · Home · Work · School
 ├─ Quote → Book
 └─ Live trip (same stack)
Rides (history)
Places (favourites + emergency contact)
Profile / Settings (payment prefs, notifications)
Help
```

**Live trip always shows:** driver + badges · vehicle · plate · ETA · FROM→TO journey line · Call · Message · Share · SOS · SafeJourney™ · Pay · Rate.

### 3.2 Driver (mobile-first · business tool)

```
Drive (home)
 ├─ Today money · trips · rating · accept/complete % · hours · bonus · demand
 ├─ GO ONLINE (hero)
 └─ Map + request cards when online
Trips
Earnings (day / week / month · charts · PDF)
Academy
Profile (photo · bio · vehicle · docs · support · settings)
```

### 3.3 Dispatch (desktop-first · mission control)

```
Map wall (default)
 ├─ Drivers: online / offline / busy / available
 ├─ Queue: waiting / active / SOS
 └─ Actions: assign · reassign · cancel · call · message
Panels: Lost property · Verification · Trip replay
Analytics strip: revenue · trips · online · waiting · ETA · cancel rate
Finance: payouts queue (approve / reject) · exports
Comms: notifications · support
Audit + global search (driver / customer / trip / vehicle)
```

### 3.4 Admin (desktop · company OS)

```
Overview (queues that need humans today)
People: drivers · dispatchers · customers · roles
Fleet: vehicles · documents
Money: pricing · commission · bonuses · promos · referrals · payouts · invoices
Network: zones / cities · heat maps
Config: maps keys · PayFast · SMS / email / push
Modules (feature flags): Food · Parcel · Marketplace · Wallet · Subscriptions · Ads
  → disabled tiles visible; enable later without rebuild
Audit + search
```

---

## 4. Component inventory

### 4.1 Exists today (keep · harden)

| Piece | Where | Notes |
|-------|-------|-------|
| Tokens | `@mitchellscab/design-tokens` + CSS `@theme` | Source of truth |
| `Button` `Input` `Card` `Label` `Badge` `Skeleton` `PageHeader` | `components/ui` | Shared primitives |
| `Money` `StatusChip` `OnlineToggle` | `components/ds` | Start of product DS |
| `RideMap` / `GoogleRideMap` | `components/cab` | Needs key + shared API |
| `RiderTripLive` | trip chrome | Strong B7 base |
| `DriverChrome` | driver tabs | P6 — extend pattern to customer |
| `PlaceField` | Places autocomplete | Keep |
| `MoneyChart` | earnings / admin | Align to PDS charts |
| `CabShell` | customer / admin / ops | Admin/ops OK; customer should move to map-first chrome |
| `BrandLogo` | auth / chrome | Locked |

### 4.2 Missing platform components (build once · reuse 4×)

| Component | Used by |
|-----------|---------|
| `AppChrome` (mobile bottom tabs + top brand) | Customer, Driver |
| `DeskChrome` (sidebar + top bar + density) | Dispatch, Admin |
| `MapStage` (full-bleed map + overlays) | Customer, Driver, Dispatch |
| `Sheet` / `BottomSheet` | Customer book + trip |
| `JourneyLine` (FROM · rail · TO) | Rider + Driver trip |
| `PersonCard` (photo · name · rating · badges) | Rider, Driver, Dispatch |
| `VehicleCard` (photo · make · model · colour · plate) | Rider, Driver, Admin |
| `RequestCard` (countdown · earn · accept/decline) | Driver |
| `KpiStat` / `KpiStrip` | Driver home, Dispatch, Admin |
| `DataTable` (search · filter · export) | Dispatch, Admin |
| `LiveDot` / `PresencePill` | Dispatch map |
| `SosBar` | Rider, Dispatch |
| `ModuleTile` (enabled / coming soon) | Admin |
| `EmptyState` / `ErrorState` / `LoadingStage` | All |
| `Motion` presets (`fadeUp`, `sheetIn`, `pulseLive`) | All |

### 4.3 Icon system

Lucide only. No emoji in product UI. No mixed icon packs.

---

## 5. Design review — weaknesses (honest)

### Customer
1. **Shell vs map:** Top `CabShell` nav competes with map-forward booking (Uber hides chrome on book).  
2. **Home / Work / School:** Favourites exist; School + one-tap density not first-class.  
3. **Quote clarity:** Distance/time present when quote returns — must always be three calm numbers before Book.  
4. **Searching state:** Needs branded “finding a driver” motion, not a spinner apology.  
5. **Receipt / tip / invoices:** History exists; tip + invoice polish incomplete.  
6. **Expo customer:** Thin shell vs web — parity lag.

### Driver
1. **KPI strip incomplete:** Earnings yes; acceptance / completion / hours / demand / bonus mostly missing.  
2. **GO ONLINE:** OnlineToggle good — needs hero scale + demand context.  
3. **Request cards:** Functional; not yet “premium stopped-car readable”.  
4. **Statements PDF:** Earnings UI; weekly/monthly PDF download not productised.  
5. **Lost property:** Not a first-class surface.  
6. **Expo driver:** Opens Academy in browser — not full native parity.

### Dispatch
1. **Not a product yet:** `/ops` reuses admin trips — no map wall, no assign theatre.  
2. **Live updates:** Polling / refresh — need presence + optimistic actions.  
3. **SOS / lost property / replay:** Spec’d in vision; not dedicated panels.

### Admin
1. **Company OS incomplete:** No unified “modules” grid; Food/Parcel marketing pages ≠ admin toggles.  
2. **Config without code:** Pricing/commission/zones partially there; SMS/email/push engines not admin-owned.  
3. **Roles:** Admin vs dispatcher exist; fine-grained permissions UI thin.  
4. **Same chrome as marketing leftovers:** Density and table patterns vary by page.

### Cross-cutting
1. **Four apps ≠ one kit:** Shared tokens, but layouts reinvent hierarchy.  
2. **Maps:** Real tiles only with web key; otherwise labelled preview — trust risk.  
3. **Accessibility:** Focus rings exist; trip critical actions need larger hit targets + contrast audit.  
4. **Performance:** Map + polling — need shared realtime strategy (not four custom timers).

---

## 6. Implementation plan (phased · quality first)

**Approval gate:** Founder replies `APPROVE DS3` (or amend).  
**No big-bang rewrite.** Each phase ships usable product and extends the PDS.

### Phase 0 — Platform Design System foundation (1 slice)

**Goal:** One kit imports everywhere.

- Extract / document PDS in `components/ds` (+ story page `/admin` or internal `/ds` optional)  
- Add: `AppChrome`, `DeskChrome`, `KpiStat`, `JourneyLine`, `PersonCard`, `VehicleCard`, `EmptyState`, motion presets  
- Lint rule / PR checklist: no new one-off button styles  

**Exit:** Customer + Driver + Admin import ≥3 new shared pieces without visual drift.

**Status (2026-08-06):** ✅ Shipped — `AppChrome` (Customer + Driver), `DeskChrome` (Admin + Ops), `JourneyLine` + `PersonCard` on rider trip, `KpiStrip` on driver home + admin network, `EmptyState` on driver trips.

### Phase 1 — Customer effortless book + trip (mobile)

**Goal:** Never think.

- Map-first home; bottom tabs (Book · Rides · Places · Profile)  
- Large Places field; Home / Work / School chips  
- Quote strip: fare · distance · time always before Book  
- Searching animation  
- Trip: JourneyLine + badges + vehicle + SOS + share polish  
- Tip + receipt clarity  

**Exit:** New rider books and completes with ≤3 conscious decisions after open.

**Status (2026-08-06):** ✅ Shipped — destination-first book, QuoteStrip, Home/Work/School + Set links, recents chips, SearchingState, trip receipt + rating polish.

### Phase 2 — Driver business cockpit

**Goal:** Driver opens app → knows if today is working.

- KPI strip (earnings, trips, rating, accept %, complete %, hours, bonus, demand)  
- Hero GO ONLINE  
- Premium RequestCard  
- Earnings graphs + PDF week/month  
- Lost property entry  
- Academy remains tab (already shipped)  

**Exit:** Driver can run a shift without leaving Drive / Trips / Earnings.

**Status (2026-08-06):** ✅ Shipped — `/api/v1/driver/cockpit`, hero OnlineToggle, RequestCard, KPI strip, week/month PDF, `/driver/lost-property`.

### Phase 3 — Dispatch mission control (desktop)

**Goal:** Ops owns the network from one map.

- Dedicated `/ops` map wall + filters  
- Queue + assign / reassign / cancel  
- Call / message actions  
- SOS + lost property panels  
- Live KPI strip  
- Global search  

**Exit:** Dispatcher never needs Admin for live trip work.

**Status (2026-08-06):** ✅ Shipped — `/ops` DispatchBoard (queue · map wall · KPIs · SOS/lost panels · search), `opsAssignDriver` / `opsReassignDriver`, `/api/v1/ops/{board,assign,reassign,search}`, `/ops/support`.

### Phase 4 — Admin company OS

**Goal:** Configure the company without engineers.

- Modules grid (Food, Parcel, Wallet… — disabled by flag)  
- Pricing / commission / bonus / promo / referral engines surfaces  
- Zone enable/disable  
- Maps + PayFast + notification config screens  
- Role permissions matrix  
- Export CSV/PDF consistency  

**Exit:** New city / promo / module flag possible from Admin alone.

### Phase 5 — Parity + polish

- Expo customer/driver catch up to web spines  
- Realtime (shared channel strategy)  
- Accessibility pass  
- Performance budget on map pages  
- Design QA checklist across four apps  

---

## 7. What we will not do in early phases

- Rebuild Expo native from scratch before PDS + web spines stabilize  
- Clone Uber pixel layouts  
- Gate drivers behind Academy to go online  
- Turn on Food/Parcel for customers before Admin module flags + Journey stubs are ready  
- Ship Dispatch “pretty mock” without assign actions  

---

## 8. Success metrics (product)

| Surface | Signal |
|---------|--------|
| Customer | Time-to-book ↓ · trip help tickets ↓ · completion ↑ |
| Driver | Online hours ↑ · accept rate ↑ · support “where is money?” ↓ |
| Dispatch | Time-to-assign ↓ · reassigns without phone calls ↑ |
| Admin | Config changes without deploy ↑ |
| Brand | Blind screenshot test: all four look same company |

---

## 9. Approval

Reply **`APPROVE DS3`** to authorise Phase 0 → then Phase 1 in order.  
Reply with numbered amendments if anything must change before build.

---

## 10. Traceability

| Vision ask | Phase |
|------------|-------|
| One design language | 0 |
| Customer easiest book + trip trust | 1 |
| Driver business KPIs + requests + PDFs | 2 |
| Dispatch map mission control | 3 |
| Admin config + future modules | 4 |
| Expo + live + a11y | 5 |
