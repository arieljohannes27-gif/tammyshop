# Finish PayFast — founder checklist

**Status:** Deployed · `productionSafe: true` · sandbox on  

## Hosting reality

| Role | URL | Notes |
|------|-----|--------|
| **Brand host** | `https://mitchellscab.vercel.app` | Vercel project **`mitchellscab`** — must be public (no Deployment Protection) for PayFast ITN |
| **Public app URL** | Value of `NEXT_PUBLIC_APP_URL` in Vercel Production | Must be HTTPS and reachable without a login wall |

Do **not** change the PayFast Notify URL until the brand host (or whatever URL is in `NEXT_PUBLIC_APP_URL`) is publicly reachable without a login wall.

## Done

- Vercel project: **`mitchellscab`**
- Production deployed (MitchellsCAB monorepo build)
- PayFast keys present
- `NEXT_PUBLIC_APP_URL` set to the public production origin
- Health: `payments.productionSafe: true`, `sandbox: true`

## Your smoke test (sandbox)

1. Open the public production URL (`NEXT_PUBLIC_APP_URL`, ideally https://mitchellscab.vercel.app)  
2. Log in: `customer@mitchellscab.co.za` / `Demo1234!`  
3. Book → complete trip → **Pay with Card**  
4. Pay on PayFast sandbox  
5. Trip should become **PAID**

Notify URL PayFast should use:

`{NEXT_PUBLIC_APP_URL}/api/webhooks/payfast`

Example when brand host is public:

`https://mitchellscab.vercel.app/api/webhooks/payfast`

## Cut over / unlock brand host

If `mitchellscab.vercel.app` shows a Vercel login wall, PayFast cannot talk to it.

1. Vercel → mitchellscab → **Settings → Deployment Protection** → turn off for Production (or allow public)  
2. Set `NEXT_PUBLIC_APP_URL=https://mitchellscab.vercel.app`  
3. Update PayFast Notify URL to `https://mitchellscab.vercel.app/api/webhooks/payfast`  
4. Redeploy  

## Live money (later)

When sandbox test works: set `PAYFAST_SANDBOX=false` → redeploy → `liveReady: true`.
