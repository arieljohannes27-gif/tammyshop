# R1 — Ride vehicle classes

**Package:** R1 (founder-directed)  
**Status:** Complete — 2026-08-04  
**Authorised:** Founder directed hatchback / sedan / 7-seater (+ luxury later)  
**Depends on:** P1 rider · P2 driver · F1 flags · fare policies  
**Scope:** Rider-facing ride options · driver vehicle class on signup/docs · quote multipliers · dispatch match by class · Luxury gated by flag  
**Out of scope:** Dynamic surge · luxury fleet ops · changing VehicleCategory service matrix (CAR still = car service)

---

## 1. Classes (V1)

| Class | Seats (guide) | Live | Fare vs Sedan |
|-------|---------------|------|---------------|
| Hatchback | ~4 | Yes | 0.90× |
| Sedan | ~4 | Yes (default) | 1.00× |
| 7-seater | ~7 | Yes | 1.35× |
| Luxury | premium | **Flag off** | 1.80× |

`VehicleCategory` stays `CAR` for Ride service matrix.  
`RideClass` is the product option riders and drivers pick.

---

## 2. Code

| Path | Role |
|------|------|
| `RideClass` enum · Vehicle / Trip / TripRequest | Schema |
| `@mitchellscab/types` ride catalogue | Labels · multipliers · seats |
| `FEATURE_RIDE_LUXURY` | Luxury gate (default false) |
| Quote · trip create · dispatch | Match `rideClass` |
| Book UI · driver documents | Selectors |

---

## 3. Claims

Do not market Luxury as live until `FEATURE_RIDE_LUXURY=true` and supply exists.
