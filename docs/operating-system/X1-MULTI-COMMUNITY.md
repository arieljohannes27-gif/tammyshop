# X1 — Multi-community model

**Package:** X1 (Year-1 Build Plan · Phase 3)  
**Status:** Complete — 2026-08-02  
**Depends on:** A2 (Journey / Community schema), A3 (`packages/community`), P1 (ride request)  
**Scope:** Communities as first-class · LIVE vs READY · public catalogue · register/ride gates · admin list  
**Out of scope (at X1 ship):** X2 checklist · X3 Athlone pilot (later completed)

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Communities first-class with launch status | **Done** — `CommunityLaunchStatus` LIVE / READY / PLANNED |
| Mitchells Plain LIVE + next community config | **Done** — Athlone READY, Ride not live, sign-ups closed |
| Shared community kernel | **Done** — `@mitchellscab/community` |
| Public API: live + upcoming | **Done** — `GET /api/v1/communities` |
| Register gated by `acceptingSignups` | **Done** — optional `communitySlug` |
| Ride gated by LIVE + pickup geofence | **Done** — trip request asserts |
| Rider UI community context | **Done** — selector when multiple LIVE; upcoming hint |
| Admin visibility | **Done** — `/admin/communities` + admin API |

---

## 2. Launch rules

| Status | Meaning | Public Ride | Sign-ups |
|--------|---------|-------------|----------|
| **LIVE** | Operable theatre | Yes (if Ride `ServiceOffering.isLive`) | Usually open |
| **READY** | Configured next area | No | No (default) |
| **PLANNED** | Placeholder | No | No |

**Claims lock:** Public coverage must list only LIVE communities. Athlone is LIVE **pilot** — say “pilot,” not city-wide Cape Town.

| Community | Slug | Status | Ride |
|-----------|------|--------|------|
| Mitchells Plain | `mitchells-plain` | LIVE | Live |
| Athlone | `athlone` | LIVE (pilot) | Live |

---

## 4. Code map

| Concern | Location |
|---------|----------|
| Schema | `packages/database/prisma/schema.prisma` (`launchStatus`, `acceptingSignups`, …) |
| Kernel | `packages/community/src/index.ts` |
| Seed | `packages/database/prisma/seed.ts` |
| Public list | `apps/website/src/app/api/v1/communities/` |
| Admin list | `apps/website/src/app/api/v1/admin/communities/route.ts` |
| Register | `apps/website/src/app/api/auth/register/route.ts` |
| Trip request | `apps/website/src/app/api/v1/trips/requests/route.ts` |
| Book UI | `apps/website/src/app/(customer)/customer/page.tsx` |
| Admin UI | `apps/website/src/app/(admin)/admin/communities/page.tsx` |

---

## 5. API shape

```json
GET /api/v1/communities
{
  "communities": [ /* LIVE + rideLive */ ],
  "upcoming": [ /* READY / PLANNED */ ]
}
```

Friendly errors: `COMMUNITY_NOT_LIVE`, `COMMUNITY_NOT_ACCEPTING_SIGNUPS`, `PICKUP_OUTSIDE_COMMUNITY:<name>`.

---

## 6. Next

`START X3` complete — [X3-NEXT-COMMUNITY-PILOT.md](./X3-NEXT-COMMUNITY-PILOT.md). Phase 3 done.
