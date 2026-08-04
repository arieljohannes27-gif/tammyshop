# Finish PayFast — founder checklist

**Status:** Deployed 2026-08-03 · `productionSafe: true` · sandbox on

## Done

- Vercel project renamed: `tammyshop` → **`mitchellscab`**
- Production deployed (latest MitchellsCAB build)
- PayFast keys present
- Public site (open, no login wall): **https://tammyshop-six.vercel.app**
- `NEXT_PUBLIC_APP_URL` set to that public URL (PayFast can reach it)
- Health: `payments.productionSafe: true`, `sandbox: true`

## Your smoke test (sandbox)

1. Open https://tammyshop-six.vercel.app  
2. Log in: `customer@mitchellscab.co.za` / `Demo1234!`  
3. Book → complete trip → **Pay with Card**  
4. Pay on PayFast sandbox  
5. Trip should become **PAID**

Notify URL PayFast should use:

`https://tammyshop-six.vercel.app/api/webhooks/payfast`

## About mitchellscab.vercel.app

That alias exists but is behind **Vercel SSO** (login wall). PayFast cannot talk to a locked site.

To make `https://mitchellscab.vercel.app` the public brand URL later:

1. Vercel → mitchellscab → **Settings → Deployment Protection** → turn off for Production (or allow public)  
2. Set `NEXT_PUBLIC_APP_URL=https://mitchellscab.vercel.app`  
3. Redeploy  

## Live money (later)

When sandbox test works: set `PAYFAST_SANDBOX=false` → redeploy → `liveReady: true`.
