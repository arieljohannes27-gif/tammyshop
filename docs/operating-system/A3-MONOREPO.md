# A3 — Monorepo Extract

**Package:** A3 (Platform Architecture Upgrade)  
**Status:** Complete — 2026-08-02  
**Depends on:** A0–A2  
**Scope:** npm workspaces · shared packages · Next app at `apps/website`  
**Out of scope:** Expo shells (A4) · splitting admin into its own app (A3b follow-up)

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Workspace monorepo | **Done** — npm workspaces (`apps/*`, `packages/*`) |
| Shared packages | **Done** — types, design-tokens, config, database, payments, maps, notifications, journey |
| One Next app ships Ride | **Done** — `@mitchellscab/website` |
| Build green | **Done** — `npm run build -w @mitchellscab/website` |

**Note:** Charter preferred pnpm; this environment ships **npm workspaces** (equivalent layout). Switch to pnpm later without changing folder shape.

---

## 2. Layout

```text
/
  apps/
    website/          # Next.js — marketing + rider + driver + admin
    customer-app/     # Expo — customer (A4)
    driver-app/       # Expo — driver (A4)
  packages/
    types/
    design-tokens/
    config/
    identity/         # JWT sign/verify · Bearer + cookie extract
    api-client/       # Shared fetch client for native apps
    community/        # Multi-community kernel (X1) · LIVE/READY gates
    database/         # Prisma schema + client
    payments/         # PaymentPort + PayFast adapter
    maps/             # MapsPort + Google adapter
    notifications/    # NotifyPort
    journey/          # Journey Engine
  docs/
  scripts/
```

---

## 3. Commands

| Command | Effect |
|---------|--------|
| `npm install` | Install all workspaces |
| `npm run dev` | Website dev server |
| `npm run build` | Website production build |
| `npm run dev:customer` | Expo customer app |
| `npm run dev:driver` | Expo driver app |
| `npm run db:generate` | Prisma client |
| `npm run db:push` | Schema push |
| `npm run db:seed` | Seed |

Env files are symlinked into `apps/website/` from the repo root.

---

## 4. Import rules

| Concern | Package |
|---------|---------|
| Session / fare constants | `@mitchellscab/types` |
| Colours | `@mitchellscab/design-tokens` |
| Prisma | `@mitchellscab/database` |
| Card payments | `@mitchellscab/payments` |
| Maps / nav URLs | `@mitchellscab/maps` |
| Notify | `@mitchellscab/notifications` |
| Journey Engine | `@mitchellscab/journey` |
| Identity (JWT / Bearer) | `@mitchellscab/identity` |
| Community gates (X1) | `@mitchellscab/community` |
| App-local UI / routes | `@/…` inside `apps/website` |

---

## 5. Vercel

Root `vercel.json` builds via:

`npm run db:generate && npm run build -w @mitchellscab/website`

Confirm Vercel **Root Directory** is the repo root (not `apps/website` alone), unless you configure workspace install from a subdirectory.

---

## 6. Explicit non-goals

- `apps/customer-app` / `apps/driver-app` (A4) — **shipped** · see [A4-EXPO-SHELLS.md](./A4-EXPO-SHELLS.md)  
- `apps/admin` split (optional follow-up)  
- Turborepo CI caching (turbo.json present; turbo CLI optional)

---

*End of A3*
