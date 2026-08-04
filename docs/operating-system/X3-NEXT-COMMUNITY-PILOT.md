# X3 — Next community pilot

**Package:** X3 (Year-1 Build Plan · Phase 3)  
**Status:** Complete — 2026-08-03  
**Depends on:** X1 (multi-community), X2 (city-launch checklist)  
**Authorisation:** Founder `START X3` — pilot allowed without waiting on full Y1-A metric dashboards  
**Scope:** Athlone LIVE as **pilot** · supply seeded · checklist cleared · honest multi-community claims  
**Out of scope:** National coverage language · Food/Parcel in Athlone · graduating pilot → full LIVE (ops clears `isPilot` later)

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Next community operable for Ride | **Done** — Athlone `LIVE` + Ride `isLive` |
| Marked as pilot, not full theatre | **Done** — `isPilot` + claim `Live in Athlone (pilot)` |
| Supply before demand | **Done** — ≥3 approved Athlone drivers in seed |
| X2 checklist cleared before go-live | **Done** — manuals DONE + auto supply pass |
| Claims language updated | **Done** — coverage line lists MP + Athlone (pilot) |
| Rider can book in either LIVE area | **Done** — community selector + Athlone default places |
| Promote API supports pilot | **Done** — `POST …/launch` body `{ pilot: true }` |

---

## 2. Theatre state (post-X3)

| Community | Status | Pilot | Ride | Sign-ups |
|-----------|--------|-------|------|----------|
| Mitchells Plain | LIVE | No | Live | Open |
| Athlone | LIVE | **Yes** | Live | Open |

Demo Athlone driver: `driver.athlone@mitchellscab.co.za` / `Demo1234!`  
Promo: `ATHLONE10`

---

## 3. Rules

1. **Pilot ≠ map paint** — Athlone is operable Ride with limited supply; do not claim “all of Cape Town.”
2. **Coverage copy** comes from LIVE set (`getLiveCoverageLine`) — never hardcode a second city alone.
3. **Graduate later** — clear `isPilot` and update `claimLabel` to `Live in Athlone` when ops capacity matches MP.
4. **Y1-A still owns Mitchells Plain** — pilot does not replace MP reliability as the north-star theatre.

---

## 4. Code map

| Concern | Location |
|---------|----------|
| `isPilot` | `packages/database/prisma/schema.prisma` |
| Promote + coverage | `packages/community/src/launch.ts` |
| Seed pilot go-live | `packages/database/prisma/seed.ts` |
| Admin promote | `/admin/communities/[id]` · “Promote as pilot” |
| Book UI | `apps/website/src/app/(customer)/customer/page.tsx` |
| Marketing coverage | footer + home `coverageLine` |

---

## 5. Next

Phase 3 complete. Next work is founder-directed: deepen Y1-A metrics, graduate Athlone, or expand READY configs — not automatic X4.
