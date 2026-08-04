# X2 — City-launch checklist

**Package:** X2 (Year-1 Build Plan · Phase 3)  
**Status:** Complete — 2026-08-03  
**Depends on:** X1 (`@mitchellscab/community`), P2 (driver verification), P5 (admin ops)  
**Scope:** Per-community launch readiness · supply / verification / support / claims · promote READY→LIVE gate  
**Out of scope:** Changing Y1-A metrics thresholds · legal counsel checklist (doc 09 §9 remains manual) · Athlone go-live (see X3)

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Supply metrics per community | **Done** — approved / pending / online drivers |
| Verification backlog visible | **Done** — pending drivers + soft cap auto-check |
| Support scoped to community | **Done** — `SupportTicket.communityId` + open-ticket metric |
| Claims language checklist | **Done** — auto `claimLabel` honesty + manual copy review |
| Ops can mark manual gates | **Done** — PATCH launch checklist |
| Cannot paint map without checklist | **Done** — POST promote blocked until required items pass |
| Public coverage copy from LIVE set | **Done** — `coverageLine` on communities API + marketing footer |

---

## 2. Checklist categories

| Category | Items (mode) |
|----------|----------------|
| **Config** | Geo, fare policy, Ride offering (**auto**) |
| **Supply** | ≥3 approved drivers (**auto**); supply before demand ads (**manual**) |
| **Verification** | Backlog soft cap (**auto**); doc review staffed (**manual**) |
| **Support** | Queue healthy (**auto**); capacity ready (**manual**) |
| **Claims** | `claimLabel` matches status (**auto**); marketing copy reviewed (**manual**) |

Company OS rules encoded: *supply before demand ads · ops before map paint · honesty in public*.

---

## 3. Promote READY → LIVE

When all **required** checks pass:

1. `launchStatus` → `LIVE`
2. `acceptingSignups` → `true`
3. `claimLabel` → `Live in {name}`
4. Ride `ServiceOffering.isLive` → `true`
5. Ride × CAR vehicle policy enabled
6. Audit log `COMMUNITY_PROMOTE_LIVE`

Athlone promoted under **X3** as LIVE pilot — see [X3-NEXT-COMMUNITY-PILOT.md](./X3-NEXT-COMMUNITY-PILOT.md).

---

## 4. Code map

| Concern | Location |
|---------|----------|
| Schema | `CommunityLaunchCheck`, `SupportTicket.communityId` |
| Kernel | `packages/community/src/launch.ts` |
| Admin API | `GET/PATCH/POST …/admin/communities/[id]/launch` |
| Admin UI | `/admin/communities` · `/admin/communities/[id]` |
| Public coverage | `GET /api/v1/communities` → `coverageLine` |
| Footer claims | `apps/website/src/components/cab/MarketingFooter.tsx` |
| Seed | Mitchells Plain manuals DONE; Athlone cleared + promoted in X3 |

---

## 5. Next

`START X3` complete. Phase 3 done — graduate pilots or deepen Y1-A as founder directs.
