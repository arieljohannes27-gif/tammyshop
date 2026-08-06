# Finish PayFast — founder checklist

**Status:** Deployed · `productionSafe: true` · sandbox on  

## Hosting reality (identity cleanup 2026-08)

| Role | URL | Notes |
|------|-----|--------|
| **Current public host** (PayFast can reach) | `https://tammyshop-six.vercel.app` | Legacy Vercel alias from TammyShop era — interim open production URL |
| **Target brand host** | `https://mitchellscab.vercel.app` | Project renamed to `mitchellscab`; may be behind Vercel SSO until protection is disabled |

Do **not** change PayFast Notify URL until the brand host is publicly reachable without a login wall.

## Done

- Vercel project renamed: `tammyshop` → **`mitchellscab`**
- Production deployed (MitchellsCAB monorepo build)
- PayFast keys present
- Public site (open, no login wall): **https://tammyshop-six.vercel.app** *(legacy alias — interim)*
- `NEXT_PUBLIC_APP_URL` set to that public URL (PayFast can reach it)
- Health: `payments.productionSafe: true`, `sandbox: true`

## Your smoke test (sandbox)

1. Open https://tammyshop-six.vercel.app  
2. Log in: `customer@mitchellscab.co.za` / `Demo1234!`  
3. Book → complete trip → **Pay with Card**  
4. Pay on PayFast sandbox  
5. Trip should become **PAID**

Notify URL PayFast should use (interim):

`https://tammyshop-six.vercel.app/api/webhooks/payfast`

## Cut over to mitchellscab.vercel.app

That alias may be behind **Vercel SSO** (login wall). PayFast cannot talk to a locked site.

1. Vercel → mitchellscab → **Settings → Deployment Protection** → turn off for Production (or allow public)  
2. Set `NEXT_PUBLIC_APP_URL=https://mitchellscab.vercel.app`  
3. Update PayFast Notify URL to `https://mitchellscab.vercel.app/api/webhooks/payfast`  
4. Redeploy  

## Live money (later)

When sandbox test works: set `PAYFAST_SANDBOX=false` → redeploy → `liveReady: true`.
