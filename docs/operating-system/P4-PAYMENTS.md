# P4 — Payments Production

**Package:** P4 (Year-1 Build Plan)  
**Status:** Complete — 2026-08-02  
**Depends on:** P1 cash semantics, P2 earnings truth  
**Scope:** Cash solid · PayFast configured · webhook truth · **no silent fake paid in production**

---

## 1. Definition of done (rechecked)

| Requirement | Result |
|-------------|--------|
| Cash path solid | Pass — confirm by party; PENDING row reused; idempotent settle |
| PayFast configured path | Pass — checkout requires keys in production |
| Webhook (ITN) truth | Pass — signature required when configured; amount check; COMPLETE only |
| No silent fake paid in prod | Pass — `allowPayFastSimulation()` is **false** when `NODE_ENV=production` |

---

## 2. Rules locked

1. **Production never simulates PayFast.** Missing keys → clear error, not fake PAID.  
2. **ITN in production requires configured keys** — otherwise 503.  
3. **ITN signature** must verify (alphabetical field order + passphrase).  
4. **Amount mismatch** rejects the notification.  
5. **COMPLETE** settles; **FAILED/CANCELLED** → `FAILED_PAYMENT` (retryable).  
6. **`finalizePaidTrip` is idempotent** — no double wallet credit on ITN retry.  
7. **Dev simulation** only when unconfigured **and** `PAYFAST_ALLOW_SIMULATE !== "false"` **and** not production.

---

## 3. Ops checklist (before public launch)

Full runbook: [PF-PAYFAST-LAUNCH.md](./PF-PAYFAST-LAUNCH.md)

Set on Vercel (production):

| Variable | Value |
|----------|--------|
| `PAYFAST_MERCHANT_ID` | Live or sandbox merchant id |
| `PAYFAST_MERCHANT_KEY` | Matching key |
| `PAYFAST_PASSPHRASE` | Matching passphrase |
| `PAYFAST_SANDBOX` | `true` until go-live; then `false` |
| `NEXT_PUBLIC_APP_URL` | Public **HTTPS** origin (ITN `notify_url` + return URLs) |

PayFast dashboard notify URL:

`https://YOUR-DOMAIN/api/webhooks/payfast`

Verify:

```bash
npm run payfast:check
# or
curl -s https://YOUR-DOMAIN/api/v1/health | jq .payments
```

Expect `payments.productionSafe: true` (and later `liveReady: true` when sandbox is off).

**`productionSafe` definition (2026-08-03):** keys set + HTTPS app URL + simulation off.
---

## 4. Files touched

- `src/lib/payfast.ts`  
- `src/modules/payment/service.ts`  
- `src/app/api/webhooks/payfast/route.ts`  
- `src/app/api/v1/payments/payfast/initiate/route.ts`  
- `src/app/api/v1/health/route.ts`  
- `src/app/(customer)/customer/trips/[id]/page.tsx`  
- `src/app/(driver)/driver/trips/[id]/page.tsx`  
- `src/lib/trip-copy.ts`  
- `.env.example`

---

## 5. Hand-off

**PayFast launch ops:** [PF-PAYFAST-LAUNCH.md](./PF-PAYFAST-LAUNCH.md)  
Cash remains available when keys are not yet live — prefer cash until `productionSafe` is true.

---

*End of P4*
