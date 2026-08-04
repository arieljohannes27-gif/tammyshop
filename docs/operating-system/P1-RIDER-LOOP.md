# P1 — Rider Loop Harden

**Package:** P1 (Year-1 Build Plan)  
**Status:** Complete — 2026-08-02  
**Depends on:** G1, G2  
**Scope:** Book → fare → confirm → track → pay → rate (Mitchells Plain rider)

---

## 1. Definition of done (rechecked)

| # | Requirement | Result |
|---|-------------|--------|
| 1 | Account / log in | Already pass |
| 2 | Local pickup & destination | **Hardened** — favourites with real coords, current location, quote invalidation |
| 3 | Fare before confirm | Pass (+ clear quote on place/promo change) |
| 4 | Confirm ride | Pass |
| 5 | Human status | Pass (+ `CANCELLED_TIMEOUT` copy) |
| 6 | Driver / vehicle identity | **Hardened** — colour, make, model, plate |
| 7 | Map track | Partial — calm schematic map + driver dot (street maps = later) |
| 8 | Cash / PayFast + rate | **Fixed cash** — complete no longer auto-PAID; rate after PAID only |
| 9 | Help + emergency / share | **Hardened** — call emergency on trip; share text not gated URL |
| 10 | Cancel + reason | **Fixed authz** — only trip parties |

---

## 2. Critical fixes shipped

1. **Cash settlement** — `settleTripPayment` no longer finalizes CASH/PayFast on driver complete; rider confirms cash or initiates PayFast.  
2. **Cancel ownership** — customers/drivers may only cancel their own trips.  
3. **Search timeout** — expired `SEARCHING` → `CANCELLED_TIMEOUT` on trip poll + “Book again”.  
4. **Emergency on live trip** — GET emergency + `tel:` button; Places loads/saves contact.  
5. **Share** — SMS-style trip details (no login-walled URL).  
6. **Pay / rate auth** — cash confirm party-scoped; PayFast initiate ownership; rate only when `PAID`.  
7. **Messages** — include `sender` for chat names.  
8. **Book UX** — favourites chips, GPS pickup, invalidate stale fare.

---

## 3. Explicitly deferred (not P1 blockers)

| Item | Package |
|------|---------|
| Production PayFast keys / no simulate | **P4** |
| Public tokenized track page | **P3** |
| Street-level Google Maps embed | Later / B packages |
| Driver loop harden | **P2** |
| Admin/ops daily tools | **P5** |

---

## 4. Files touched (primary)

- `src/modules/payment/service.ts`  
- `src/modules/trip/service.ts`  
- `src/app/api/v1/trips/[id]/route.ts`  
- `src/app/api/v1/trips/[id]/action/route.ts`  
- `src/app/api/v1/trips/[id]/ratings/route.ts`  
- `src/app/api/v1/payments/cash/confirm/route.ts`  
- `src/app/api/v1/payments/payfast/initiate/route.ts`  
- `src/app/api/v1/customer/emergency/route.ts`  
- `src/app/(customer)/customer/page.tsx`  
- `src/app/(customer)/customer/trips/[id]/page.tsx`  
- `src/app/(customer)/customer/favourites/page.tsx`  
- `src/lib/trip-copy.ts`

---

## 5. Hand-off

**Next:** `P2` — Driver loop harden (docs → approve → online → offer → navigate → complete → earnings).

---

*End of P1*
