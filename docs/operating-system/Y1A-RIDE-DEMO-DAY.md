# Y1A — Mitchells Plain Ride Demo Day

**Package:** Y1A (founder-directed · Year-1-A depth)  
**Status:** Complete — 2026-08-03  
**Authorised:** Founder confirmed `START Y1A` / `start y1a` on 2026-08-03  
**Depends on:** P1–P5 · X1 community model · P4 payments  
**Scope:** Harden Book → match → trip → cash/card → rate so a Mitchells Plain founder demo survives timing mistakes  
**Out of scope:** Native apps · Food/Parcel · surge · PayFast live merchant flip (ops) · marketing redesign

---

## 1. Why

P1–P5 shipped the loop. Demo day still dies on **dispatch timing**, **silent zero supply**, and **payment dead-ends**.  
Y1A fixes those without changing Brand / Journey kernels.

Aligns with Year-1 Build Plan §5 (Mitchells Plain MVP DoD).

---

## 2. Definition of done

| # | Requirement | Result |
|---|-------------|--------|
| 1 | Going online claims open SEARCHING trips | **Done** — `claimOpenTripsForDriver` |
| 2 | Decline / expiry refreshes offers to other drivers | **Done** — `refreshSearchingOffers` |
| 3 | Rider warned / blocked when zero offers at confirm | **Done** |
| 4 | Quote geofences pickup to community | **Done** |
| 5 | Card fail / unpaid card → cash settle escape | **Done** |
| 6 | Admin “Mark cash paid” on awaiting payment | **Done** |
| 7 | Driver Continue trip louder when unpaid COMPLETED | **Done** |
| 8 | Offer attention (flash + optional sound) | **Done** |
| 9 | Driver trip map uses live GPS when available | **Done** |
| 10 | Book defaults Mitchells Plain when LIVE | **Done** |

---

## 3. Demo run order (operator)

1. Driver: log in → Go online (allow location or MP fallback).  
2. Rider: Mitchells Plain → See fare → Confirm.  
3. Driver: Accept within 30s (offers refresh if declined).  
4. Advance states → **Confirm cash** (or card + ITN/simulate).  
5. Rider: Rate.

If rider books first: driver going online still receives the open trip (Y1A).

---

## 4. Code map

| Concern | Path |
|---------|------|
| Dispatch refresh / claim | `apps/website/src/modules/trip/service.ts` |
| Driver online hook | `apps/website/src/app/api/v1/driver/online/route.ts` |
| Cash escape | `apps/website/src/modules/payment/service.ts` |
| Quote geofence | `apps/website/src/modules/pricing/service.ts` |
| Rider book UX | `apps/website/src/app/(customer)/customer/page.tsx` |
| Rider SEARCHING refresh | trip GET / trip page |
| Driver home offers | `apps/website/src/app/(driver)/driver/page.tsx` |
| Driver trip map | `apps/website/src/app/(driver)/driver/trips/[id]/page.tsx` |
| Admin settle | `apps/website/src/app/(admin)/admin/trips/page.tsx` |

---

## 5. Explicit non-goals

| Item | Later |
|------|--------|
| Push notifications / SMS offers | Growth |
| Full GIS matching | Growth |
| `PAYFAST_SANDBOX=false` | PF-LIVE ops |
| Athlone graduate | Founder X package |

---

## 6. Hand-off

**Y1A complete.** Next: `START PF-LIVE`, graduate Athlone, or new package.

---

*End of Y1A*
