# B7 — Rider Live Trip Chrome

**Package:** B7 (founder-directed brand surface)  
**Status:** Complete — 2026-08-03  
**Authorised:** Founder confirmed `approve` / START B7 on 2026-08-03  
**Depends on:** B1 tokens · B4 shell · B5 type · B6 home mock · SJ1 SafeJourney · P1 rider loop  
**Scope:** Live `/customer/trips/[id]` map-first chrome matching the B6 phone mock — ETA, driver photo, fare, pickup/dropoff, Journey Timeline™, Call / Chat / Share / SOS, pay & rate & cancel still operable  
**Out of scope:** Expo native shells · booking home redesign · driver app chrome · Share page redesign · new safety claims

---

## 1. Why

The home hero mock became the founder’s visual SoT for the rider trip experience.  
Marketing must not outshine the product — the live trip screen is the product.

| Principle | Answer |
|-----------|--------|
| Why? | One continuous product truth from marketing → ride |
| Who? | Riders mid-trip who need map + trust actions first |
| Trust? | Same SafeJourney™ / Share / SOS language as operable features |
| Claims? | No theatre — buttons call real share / tel / chat APIs |

---

## 2. Definition of done

| # | Requirement | Result |
|---|-------------|--------|
| 1 | Map-first full trip viewport (sheet over map) | **Done** |
| 2 | Status + fare + payment method chip | **Done** |
| 3 | Pickup / dropoff strip | **Done** |
| 4 | Driver photo (avatar or initials) · rating · vehicle · plate | **Done** |
| 5 | Journey Timeline™ from trip status | **Done** |
| 6 | Call · Chat · Share Journey · SOS | **Done** |
| 7 | ETA when estimable | **Done** — `estimateEtaMinutes` on trip GET |
| 8 | Pay / rate / cancel / searching / timeout still work | **Done** |
| 9 | PhoneMockup remains the marketing mirror of this chrome | **Done** |

---

## 3. Code map

| Path | Role |
|------|------|
| `components/cab/RiderTripLive.tsx` | Map-first trip chrome |
| `components/cab/RideMap.tsx` | Street-style denser map + fill mode |
| `app/(customer)/customer/trips/[id]/page.tsx` | Wires live trip → RiderTripLive |
| `app/api/v1/trips/[id]/route.ts` | Adds `etaMinutes` for rider payload |

---

## 4. Visual contract (locked to B6 mock)

- Street-style map canvas · blue pickup · mustard route / car · black destination  
- SafeJourney™ live pill  
- Bottom sheet: status · fare · route · driver · timeline · action tiles  
- SOS = emergency / trusted contact (or Places if none)  
- No Google / third-party map branding

---

## 5. Next

Founder-directed: PF-LIVE · Athlone graduate · I2 · or new READY.
