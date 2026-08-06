# MitchellsCAB

**Community mobility for Mitchells Plain and beyond.**

Monorepo for the MitchellsCAB ride-hailing platform: customer app, driver app, website (marketing + customer/driver web + admin + ops), shared packages, Prisma/Postgres, Google Maps, and PayFast.

## Stack

- **Website:** Next.js 15 · React 19 · TypeScript · Tailwind CSS 4  
- **Mobile shells:** Expo (customer + driver)  
- **Data:** Prisma · PostgreSQL (local Docker or Supabase)  
- **Maps:** Google Maps Platform (`@mitchellscab/maps`)  
- **Payments:** PayFast (`@mitchellscab/payments`)  
- **Tooling:** npm workspaces · Turborepo  

## Repository layout

```
apps/
  website/          # Next.js — marketing, /customer, /driver, /admin, /ops, API
  customer-app/     # Expo customer shell
  driver-app/       # Expo driver shell
packages/
  database/         # Prisma schema + seed (source of truth for DB)
  maps/ payments/ identity/ journey/ community/ …
docs/
  operating-system/ # Product & engineering source of truth
  archive/          # Legacy TammyShop materials (do not re-apply)
```

Canonical docs: [`docs/SOURCE-OF-TRUTH.md`](./docs/SOURCE-OF-TRUTH.md).

## Quick start

```bash
# 1. Database (optional local)
docker compose up -d

# 2. Environment
cp .env.example .env
# Set DATABASE_URL / DIRECT_URL (local docker or Supabase)

# 3. Install, schema, seed
npm install
npm run db:push
npm run db:seed

# 4. Website
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run dev:customer   # Expo customer
npm run dev:driver     # Expo driver
```

## Demo logins (after seed)

| Role | Email | Password |
|------|-------|----------|
| Customer | `customer@mitchellscab.co.za` | `Demo1234!` |
| Admin | `admin@mitchellscab.co.za` | `AdminDemo2026!` |
| Drivers | seeded `*@mitchellscab.co.za` | `Demo1234!` |

See `packages/database/prisma/seed.ts` for the full account list.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Website dev server |
| `npm run build` | Production build (website) |
| `npm run db:push` | Push Prisma schema |
| `npm run db:seed` | Seed communities + demo users |
| `npm run payfast:check` | Validate PayFast env |
| `npm run brand:generate` | Regenerate brand rasters |

## Deploy

See [`DEPLOY.md`](./DEPLOY.md) and PayFast ops: [`docs/operating-system/PF-PAYFAST-LAUNCH.md`](./docs/operating-system/PF-PAYFAST-LAUNCH.md).

## Legacy note

This repository previously hosted **TammyShop** (inventory/POS). That domain was replaced by MitchellsCAB. Historical SQL and wireframes live under `docs/archive/` and `supabase/archive/` — **Prisma under `packages/database` is the database source of truth.** Do not re-run archived TammyShop migrations against a MitchellsCAB database.
