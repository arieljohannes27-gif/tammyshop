# PF — PayFast launch (ops)

**Package:** Founder-directed (post Year-1 packages)  
**Status:** Ops package ready — 2026-08-03  
**Local check:** keys present · `productionSafe: true` · sandbox on · target `NEXT_PUBLIC_APP_URL=https://mitchellscab.vercel.app`  

**Live blocker:** Target brand host `mitchellscab.vercel.app` may still be behind Vercel Deployment Protection. Working public host (PayFast-reachable) remains the legacy alias `tammyshop-six.vercel.app` until cutover. Finish steps: [PF-FINISH-CHECKLIST.md](./PF-FINISH-CHECKLIST.md)  
**Depends on:** P4 (payment truth), A1 PaymentPort  
**Scope:** Merchant keys on Vercel · HTTPS app URL · health gate · sandbox → live  
**Out of scope:** Committing secrets · changing cash path · new card providers

---

## 1. Goal

`GET /api/v1/health` →

```json
"payments": {
  "configured": true,
  "productionSafe": true,
  "liveReady": true,
  "sandbox": false
}
```

`productionSafe` means: merchant id + key + passphrase set, `NEXT_PUBLIC_APP_URL` is **https**, simulation off.  
`liveReady` means: productionSafe **and** `PAYFAST_SANDBOX=false` (live host).

---

## 2. Vercel env (production)

| Variable | Value |
|----------|--------|
| `PAYFAST_MERCHANT_ID` | From PayFast dashboard |
| `PAYFAST_MERCHANT_KEY` | Matching key |
| `PAYFAST_PASSPHRASE` | Salt passphrase |
| `PAYFAST_SANDBOX` | `true` while testing · `false` for live |
| `PAYFAST_ALLOW_SIMULATE` | omit / ignored in production |
| `NEXT_PUBLIC_APP_URL` | `https://your-domain` (no trailing slash) |

Redeploy after setting env.

---

## 3. PayFast dashboard

1. Create / verify merchant at [payfast.co.za](https://www.payfast.co.za/) (sandbox: [sandbox.payfast.co.za](https://sandbox.payfast.co.za/)).
2. Copy Merchant ID, Merchant Key, set passphrase.
3. ITN / notify URL (also sent per checkout):

`https://YOUR-DOMAIN/api/webhooks/payfast`

---

## 4. Verify

```bash
# Local (with .env loaded)
npm run payfast:check

# Production
curl -s https://YOUR-DOMAIN/api/v1/health | jq .payments
```

Admin → Overview shows the same checklist (no secrets).

**Smoke test (sandbox first):**

1. Book ride → complete as cash path works, or choose Card.
2. Initiate card pay → redirect to PayFast sandbox.
3. Complete payment → trip becomes PAID via ITN webhook.
4. Confirm driver wallet credit once (idempotent on retry).

Then set `PAYFAST_SANDBOX=false` and repeat one low-value live test.

---

## 5. Rules (P4)

- Production never simulates PayFast.
- Missing keys → clear error, not fake PAID.
- ITN signature + amount check required when configured.
- Prefer cash until `productionSafe` is true.

---

## 6. Code map

| Concern | Location |
|---------|----------|
| Adapter | `packages/payments/src/adapters/payfast.ts` |
| Health | `apps/website/src/app/api/v1/health/route.ts` |
| ITN | `apps/website/src/app/api/webhooks/payfast/route.ts` |
| Admin checklist | `/admin` |
| Check script | `npm run payfast:check` |
