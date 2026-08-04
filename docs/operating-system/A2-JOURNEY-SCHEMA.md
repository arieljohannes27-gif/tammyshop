# A2 — Journey Schema + Service Matrix

**Package:** A2 (Platform Architecture Upgrade)  
**Status:** Complete — 2026-08-02  
**Depends on:** A0, A1  
**Scope:** Journey fields on Trip · Ride definition · service × vehicle × community · roles · CARD method  
**Out of scope:** Food/Parcel fulfilment · monorepo (A3) · native apps (A4)

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Journey aggregate (incremental) | **Done** — `trips` / `trip_requests` carry `serviceType`, `vehicleCategory`, `phase` |
| Shared phases + Ride states | **Done** — `JourneyPhase` + Ride `TripStatus` via Journey Engine |
| Ride JourneyDefinition | **Done** — `src/modules/journey/definitions/ride.ts` |
| Service × vehicle × community | **Done** — `ServiceOffering`, `ServiceVehiclePolicy`, fare policy matrix |
| Roles Restaurant / Merchant | **Done** — enum seats (no portals yet) |
| Provider-agnostic CARD | **Done** — `PaymentMethod.CARD`; legacy `PAYFAST` still readable |

---

## 2. Schema additions

| Enum / model | Purpose |
|--------------|---------|
| `ServiceType` | RIDE · FOOD · PARCEL · BUSINESS · COMMERCE |
| `VehicleCategory` | CAR · SCOOTER · MOTORBIKE · BICYCLE · VAN · TAXI · TRUCK |
| `JourneyPhase` | DRAFT · MATCHING · ACTIVE · SETTLING · CLOSED · CANCELLED |
| `ServiceOffering` | Per-community live flag |
| `ServiceVehiclePolicy` | Eligibility + optional commission override |
| `FarePolicy` | Now keyed by service + vehicle |
| `Vehicle.category` | Defaults CAR |
| `Payment.provider` / `providerRef` | Card provider metadata |

**Naming:** Product says Journey; table remains `trips` until a later rename is worth the cutover.

---

## 3. Code

```text
src/modules/journey/
  types.ts · engine.ts · catalogue.ts
  definitions/ride.ts · definitions/index.ts
```

- `assertTransition` / `assertServiceLive` / `assertVehiclePolicy` gate the Ride loop  
- `GET /api/v1/communities` returns `services[]` catalogue  
- Booking accepts `serviceType` / `vehicleCategory` (defaults RIDE / CAR)  
- Payment UI + storage prefer **CARD** (PAYFAST accepted as legacy)

---

## 4. Production notes

- Schema pushed to Supabase (2026-08-02)  
- Backfill script: `scripts/a2-backfill.ts` (offerings + CAR policies + phase sync)  
- Fresh seed creates Mitchells Plain Ride live + Food/Parcel not live  

---

## 5. Explicit non-goals

- Implementing Food/Parcel JourneyDefinitions  
- Renaming `trips` table  
- Restaurant/Merchant portal UI  

---

*End of A2*
