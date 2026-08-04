# P3 — Trust Primitives

**Package:** P3 (Year-1 Build Plan)  
**Status:** Complete — 2026-08-02  
**Depends on:** P1, P2  
**Scope:** Verification gate · cancel reasons · share + emergency honest UX

---

## 1. Definition of done (rechecked)

| Area | Result |
|------|--------|
| Verification gate enforced | **Hardened** — approve / online / offers require docs + vehicle |
| Cancel reasons | **Hardened** — required on API; shown after cancel |
| Share | **Shipped** — public `/share/[token]` live track (no login) |
| Emergency | **Hardened** — available while searching; add-contact prompt |

---

## 2. Shipped

### Verification
- Admin **cannot approve** without LICENCE, PDP, ID, VEHICLE_REG **and** an active vehicle  
- Go **online** blocked without vehicle + required doc types  
- Offer fan-out only to approved online drivers **with** active vehicles  
- Shared rules in `src/lib/trust.ts`

### Public trip share
- `Trip.shareToken` (unique, default uuid)  
- Public API `GET /api/v1/share/[token]`  
- Public page `/share/[token]` — status, map, driver/vehicle, polls every 5s  
- Middleware allowlist for `/share/*` and `/api/v1/share/*`  
- Rider Share sends live track URL (plus text fallback)

### Cancel + emergency
- Cancel requires a non-empty reason  
- Cancelled trips show the reason (rider / driver / share page)  
- Searching: Share + emergency call / add-contact

### Claims alignment
- Safety / Home trip-sharing copy updated to match public live link

---

## 3. Schema note

`share_token` column applied to production Supabase (`oyljdxz…`) via `prisma db push`.  
Local `.env` may still point at the old dead project — prefer `.env.production.local` values for local DB work.

---

## 4. Deferred

| Item | Package |
|------|---------|
| Production PayFast / no simulate | **P4** |
| Admin document file viewer polish | **P5** |
| Cancel fees / reassignment policy | Later |

---

## 5. Hand-off

**Next:** `P4` Payments production.

---

*End of P3*
