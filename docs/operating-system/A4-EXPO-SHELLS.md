# A4 — Expo Shells

**Package:** A4 (Platform Architecture Upgrade)  
**Status:** Complete — 2026-08-02  
**Depends on:** A3 · F1 · I1  
**Scope:** Expo customer + driver apps · shared `@mitchellscab/api-client` · Bearer auth · Ride-first shells  
**Out of scope:** App Store / Play release · maps SDK polish · Food/Parcel UI · SafeJourney productization (SJ1) · push notifications

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| `apps/customer-app` Expo shell | **Done** — login · quote · Book a Ride (cash) |
| `apps/driver-app` Expo shell | **Done** — login · online · offers · accept/decline |
| Same API as website | **Done** — `/api/auth/*` + `/api/v1/*` only |
| Bearer Identity (I1) | **Done** — token in SecureStore · `Authorization: Bearer` |
| Feature flags respected | **Done** — customer checks `RIDE` via `/api/v1/flags` |
| Shared client package | **Done** — `@mitchellscab/api-client` |
| Design tokens | **Done** — `@mitchellscab/design-tokens` (ink / mustard) |

---

## 2. Layout

```text
apps/
  website/          # API gateway + web
  customer-app/     # Expo — riders
  driver-app/       # Expo — drivers
packages/
  api-client/       # fetch + Bearer helpers
  identity/         # JWT (server)
  design-tokens/
  …
```

---

## 3. Commands

| Command | Effect |
|---------|--------|
| `npm run dev` | Website + API on `:3000` |
| `npm run dev:customer` | Expo customer Metro |
| `npm run dev:driver` | Expo driver Metro |

Set API base for device testing:

```bash
# apps/customer-app/.env  or  apps/driver-app/.env
EXPO_PUBLIC_API_URL=http://192.168.x.x:3000
```

Demo logins (seed): `customer@mitchellscab.co.za` / `driver@mitchellscab.co.za` · `Demo1234!`

---

## 4. Client rules (locked)

1. Apps talk to HTTPS API only — no Prisma, no PayFast, no direct Supabase business writes.  
2. Auth = I1 Bearer (cookie path stays website-only).  
3. Live verticals come from flags + community catalogue — do not hardcode Food live.  
4. One customer app adapts by catalogue later; A4 ships Ride shell only.

---

## 5. Explicit non-goals

- Production EAS build / store listing  
- Full trip timeline / chat / ratings UI parity with web  
- Background location tracking polish  
- Admin native app  

---

## 6. Next

Optional `START SJ1` (SafeJourney™). Product packages resume per Year-1 plan (B2 marketing slim, etc.).
