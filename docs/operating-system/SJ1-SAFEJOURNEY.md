# SJ1 — SafeJourney™ MVP

**Package:** SJ1 (Directive gap gate)  
**Status:** Complete — 2026-08-02  
**Depends on:** P3 trust primitives · F1 flags · NotifyPort (A1)  
**Scope:** Brand · trusted contacts · parent/child booking · share enrichment · notify fan-out · honest legal copy  
**Out of scope:** Real SMS provider · SOS button to emergency services · national safety marketing claims beyond operated tools

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| **SafeJourney** name on rider trip + safety surfaces | **Done** |
| Trusted contacts N ≥ 1 | **Done** — `TrustedContact` + Places UI (up to 5) |
| Book for someone else / child flag | **Done** — behind `PARENT_BOOKING` (default on) |
| Share: photo, plate/colour, status, ETA | **Done** — `/share/[token]` + API |
| Notify on assigned / arrived / completed | **Done** — NotifyPort SMS stub + rider IN_APP |
| Legal-safe copy (not emergency services) | **Done** — share, trip, Places, Safety |

---

## 2. Schema

| Model / field | Role |
|---------------|------|
| `TrustedContact` | name, phone, relation, `notifyTrips` |
| `Trip.bookedForOther` | Family booking |
| `Trip.passengerName` / `passengerIsChild` | Passenger metadata |
| Legacy `emergencyName` / `Phone` | Mirrored from primary trusted contact |

---

## 3. APIs

| Endpoint | Role |
|----------|------|
| `GET/PUT /api/v1/customer/trusted-contacts` | Manage contacts |
| `GET/PUT /api/v1/customer/emergency` | Legacy; syncs primary contact |
| `GET /api/v1/share/[token]` | Enriched SafeJourney snapshot |
| `POST /api/v1/trips/requests` | Optional parent-booking fields |

Fan-out: `modules/safejourney/service.ts` → `notifySafeJourneyEvent` after accept / arrived / complete.

SMS channel uses **stub adapter** until a real provider is wired (`data.toPhone`).

---

## 4. Flags

| Flag | Default after SJ1 |
|------|-------------------|
| `SAFEJOURNEY` | on |
| `PARENT_BOOKING` | on |

---

## 5. Honest claims

Allowed: share link, trusted contacts, document verification, live track, ETA estimate.  
Not allowed: “we are emergency services”, “we dispatch police”, unverified background-check claims.

---

## 6. Next

Product packages (e.g. B2 marketing slim). Real SMS/WhatsApp adapters when authorised.
