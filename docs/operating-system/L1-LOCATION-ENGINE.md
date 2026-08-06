# L1 — Location Engine (Google primary)

**Package:** L1 (founder-directed CX)  
**Status:** Complete — 2026-08-04  
**Authorised:** Founder directed immediate Google Maps Platform as V1 Location Provider  
**Depends on:** A1 maps port · P1 rider loop · existing favourites  
**Scope:** Location Engine abstraction · Google Places autocomplete · recent locations · saved Home/Work/School · current location · auto route preview · ETA · fare estimate · smooth driver tracking · multi-key security model  
**Out of scope:** Native Maps SDK polish on Expo (keys documented for later) · non-Google provider swap in V1 · live traffic pricing

---

## 1. Why

Customer experience over infrastructure cost. Location must feel like a premium mobility app from the first keystroke — without screens talking to Google directly.

---

## 2. Architecture

```text
UI / Expo shells
      ↓
Location Engine  (@mitchellscab/maps)
      ↓
GoogleMapsProvider (V1 primary)  ·  LocalFallback
```

| Rule | Detail |
|------|--------|
| No direct Google from UI | All Places / Directions / Geocode via Location Engine |
| Interchangeable | `LocationPort` — swap provider without rewriting screens |
| Keys | Separate restricted keys per surface (server never public) |

### Key env vars

| Variable | Surface |
|----------|---------|
| `GOOGLE_MAPS_SERVER_KEY` | Server Places / Directions / Geocode (**required**) |
| `NEXT_PUBLIC_GOOGLE_MAPS_WEB_KEY` | Website Maps JS (optional; never Places server calls) |
| `GOOGLE_MAPS_ANDROID_CUSTOMER_KEY` | Customer Android |
| `GOOGLE_MAPS_IOS_CUSTOMER_KEY` | Customer iOS |
| `GOOGLE_MAPS_ANDROID_DRIVER_KEY` | Driver Android |
| `GOOGLE_MAPS_IOS_DRIVER_KEY` | Driver iOS |

Legacy: `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` / `GOOGLE_MAPS_SERVER_KEY` still accepted as fallbacks.

---

## 3. Definition of done

| # | Feature | Result |
|---|---------|--------|
| 1 | Places Autocomplete via Engine | **Done** |
| 2 | Recent locations | **Done** |
| 3 | Saved Home / Work / School / Custom | **Done** |
| 4 | One-tap current location (+ reverse geocode) | **Done** |
| 5 | Route preview after destination | **Done** (auto-quote) |
| 6 | ETA on quote | **Done** |
| 7 | Fare estimate before book | **Done** |
| 8 | Smooth live driver marker | **Done** |
| 9 | Location Engine abstraction | **Done** |
| 10 | Multi-key model documented + server-only Places | **Done** |
| 11 | Book CX: greeting + chips + search | **Done** |

---

## 4. Code map

| Path | Role |
|------|------|
| `packages/maps` | Location Engine + Google provider |
| `FavouriteLocation.kind` · `RecentLocation` | Schema |
| `/api/v1/places/*` · `/api/v1/customer/recents` | APIs |
| `customer/page.tsx` · `PlaceField` · `RideMap` | Rider CX |

---

## 5. Claims

Google is the V1 provider. Local landmark fallback remains when the server key is missing — product still books; autocomplete quality depends on `GOOGLE_MAPS_SERVER_KEY`.
