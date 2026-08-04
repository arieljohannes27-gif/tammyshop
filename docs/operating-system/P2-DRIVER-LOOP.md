# P2 — Driver Loop Harden

**Package:** P2 (Year-1 Build Plan)  
**Status:** Complete — 2026-08-02  
**Depends on:** P1 (cash stays COMPLETED until confirm)  
**Scope:** Docs → approve → online → offer → navigate → complete → earnings

---

## 1. Definition of done (rechecked)

| # | Requirement | Result |
|---|-------------|--------|
| 1 | Apply + upload documents | **Hardened** — real file upload + required checklist |
| 2 | Wait; can’t go online until approved | Pass (clearer pending/rejected UX) |
| 3 | Online / offline obvious | Pass |
| 4 | Offer scannable in seconds | **Hardened** — countdown, 90% earn, distance, pay method |
| 5 | Accept / decline in timeout | **Hardened** — Decline API + UI; expire stale offers |
| 6 | Navigate Maps / Waze | Pass |
| 7 | Honest trip progress | **Hardened** — start only after arrived; cash/PayFast wait copy |
| 8 | Earnings 90% / 10% clear | **Hardened** — offer, trip, earnings page; PAID-only totals |
| 9 | Access Help | Pass (nav label Help) |

---

## 2. Critical fixes shipped

1. **Decline offers** — `POST /api/v1/driver/offers/[id]/decline` + Home button.  
2. **Offer scan UX** — seconds left, you keep 90%, platform 10%, pickup distance, cash/PayFast.  
3. **Active trip resume** — Home “Continue trip” when mid-job or unpaid complete.  
4. **Busy / vehicle guards** — can’t accept without active vehicle or while on another trip.  
5. **Cash confirm** — reuses PENDING payment row (no duplicate COMPLETED payments).  
6. **Trip states** — Start only from `DRIVER_ARRIVED`; cash/PayFast waiting copy; paid confirmation with earn amount.  
7. **Earnings truth** — day/week/month from `PAID`/`RATED` only; recent trips + withdrawals list.  
8. **Documents** — multipart file upload to `/uploads/drivers/...`, checklist (licence, PDP, ID, vehicle reg + vehicle).

---

## 3. Deferred

| Item | Package |
|------|---------|
| Production PayFast / no simulate | **P4** |
| Admin deep document viewer polish | **P5** |
| Cloud durable file storage (S3) | Later scale |

---

## 4. Hand-off

**Next:** `P3` Trust primitives (verification gate polish, share/emergency completeness) or `P4` Payments production.

---

*End of P2*
