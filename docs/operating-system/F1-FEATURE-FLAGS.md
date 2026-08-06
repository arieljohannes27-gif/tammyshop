# F1 — Feature Flags

**Package:** F1 (Directive gap gate)  
**Status:** Complete — 2026-08-02  
**Depends on:** Directive (doc 13), A3 (`@mitchellscab/config`)  
**Scope:** Kill-switch flags · marketing gates · API snapshot · catalogue AND  
**Out of scope:** Remote flag service · per-user experiments · A4 client wiring (consumes `/api/v1/flags`)

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Shared flags API in `@mitchellscab/config` | **Done** — defaults, env kill switches, snapshot |
| Marketing verticals gated when off | **Done** — `/food` `/parcel` `/business` → `notFound()` |
| Catalogue / journey respects flags | **Done** — `getCommunityCatalogue` + `assertServiceLive` |
| Public bootstrap for clients | **Done** — `GET /api/v1/flags` + `features` on `/api/v1/health` |
| Env documented | **Done** — `.env.example` |

---

## 2. Flags

| Flag | Default | Notes |
|------|---------|--------|
| `RIDE` | on | Year-1 live product |
| `FOOD` | off | Marketing 404 until on |
| `PARCEL` | off | Marketing 404 until on |
| `BUSINESS` | off | Marketing 404 until on |
| `COMMERCE` | off | Reserved |
| `SAFEJOURNEY` | on | Primitives exist; SJ1 productizes brand |
| `PARENT_BOOKING` | on | SJ1 — book for someone else / child |
| `DRIVER_WALLET` | on | P2/P4 |
| `LOYALTY` | off | Later |
| `RIDE_LUXURY` | off | R1 — Luxury ride class (gated until supply) |

**Resolution order:** `FEATURE_<NAME>` (server) → `NEXT_PUBLIC_FEATURE_<NAME>` → default.

**Second gate:** community `ServiceOffering.isLive` must also be true for catalogue `isLive`.

---

## 3. Code map

| Concern | Location |
|---------|----------|
| Flag API | `packages/config/src/index.ts` |
| Page gate helper | `apps/website/src/lib/flags.ts` → `requireFeature` |
| Marketing pages | `apps/website/src/app/(marketing)/{food,parcel,business}/page.tsx` |
| Visible services/vehicles | `apps/website/src/lib/services.ts` |
| Journey catalogue | `packages/journey/src/catalogue.ts` |
| Flags API | `apps/website/src/app/api/v1/flags/route.ts` |
| Health embed | `apps/website/src/app/api/v1/health/route.ts` |

---

## 4. Ops

Enable a vertical only when product + ops are ready:

```bash
FEATURE_FOOD=true
# optional Edge/client mirror:
NEXT_PUBLIC_FEATURE_FOOD=true
```

Then set `ServiceOffering.isLive` for the community. Flags alone do not invent live catalogue rows.

---

## 5. Next

`START A4` when ready for Expo shells. Optional `START SJ1` before safety marketing.
