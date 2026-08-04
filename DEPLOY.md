# Deploy MitchellsCAB (Vercel)

## 1. Supabase Postgres

- `DATABASE_URL` — pooler port **6543** + `?pgbouncer=true`
- `DIRECT_URL` — session/direct port **5432**

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

## 2. PayFast (card payments)

See full ops checklist: [docs/operating-system/PF-PAYFAST-LAUNCH.md](./docs/operating-system/PF-PAYFAST-LAUNCH.md)

| Variable | Notes |
|----------|--------|
| `PAYFAST_MERCHANT_ID` | Dashboard |
| `PAYFAST_MERCHANT_KEY` | Dashboard |
| `PAYFAST_PASSPHRASE` | Salt passphrase |
| `PAYFAST_SANDBOX` | `true` until go-live, then `false` |
| `NEXT_PUBLIC_APP_URL` | `https://YOUR-DOMAIN` (required for ITN) |

Notify URL: `https://YOUR-DOMAIN/api/webhooks/payfast`

Verify: `GET /api/v1/health` → `payments.productionSafe: true`

Without keys in production, card checkout fails clearly — cash still works.

## 3. Vercel

1. Import repo; **Root Directory** = repo root (npm workspaces).
2. Set env from `.env.example` (never commit secrets).
3. Build uses `npm run db:generate && npm run build -w @mitchellscab/website`.
4. After first deploy, set `NEXT_PUBLIC_APP_URL` to the production HTTPS URL → redeploy.

## 4. Smoke

1. Demo login: `customer@mitchellscab.co.za` / `Demo1234!`
2. Book → complete → cash confirm **or** card (sandbox).
3. Admin `/admin` → PayFast checklist green.

## Security

- Never commit `.env` / `.env.production.local`
- Strong `JWT_SECRET`
- Stay on sandbox until merchant account is verified
