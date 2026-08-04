# B3 — Safety & Drive Truth

**Package:** B3 (Year-1 Build Plan)  
**Status:** Complete — 2026-08-02  
**Depends on:** G1 claims freeze · SJ1 SafeJourney · B2 home slim · P3 trust gate  
**Scope:** `/safety` operable claims · `/drivers` apply funnel · docs match `lib/trust.ts`  
**Out of scope:** About rewrite · in-app shell (B4) · inventing new safety products

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Safety answers “Will I be looked after?” | **Done** — operated tools + honest limits |
| Claims match product | **Done** — verification, online gate, tracking, SafeJourney, support |
| Explicit non-claims | **Done** — no background checks, no emergency dispatch, no 24/7 SLA, no national coverage |
| Drive answers “Can I earn fairly?” → apply | **Done** — apply path + CTAs throughout |
| Required docs = server gate | **Done** — ID, licence, PDP, vehicle reg (dropped insurance-as-required) |
| Cars live; scooter not equal product | **Done** — one roadmap line |

---

## 2. Page jobs (IA)

| Page | Question | Primary actions |
|------|----------|-----------------|
| `/safety` | Will I be looked after? | Book a Ride · Contact support |
| `/drivers` | Can I earn fairly here? | Apply to drive · Log in |

---

## 3. Truth locks (B3)

1. Required driver docs = `REQUIRED_DRIVER_DOC_TYPES` in `apps/website/src/lib/trust.ts`.  
2. Commission claim = 90/10 only.  
3. Payouts = “withdraw when ready” — not weekly guarantee.  
4. SafeJourney language matches SJ1 (facilitate share/contact; not a response agency).  
5. Geographic claim = Mitchells Plain live only.

---

## 4. Code

| Path | Change |
|------|--------|
| `apps/website/src/app/(marketing)/safety/page.tsx` | Rewritten |
| `apps/website/src/app/(marketing)/drivers/page.tsx` | Rewritten as funnel |

Card grids replaced with ordered lists where possible (one job per section).

---

## 5. Next

Year-1 Phase 2 brand surfaces complete (B1–B4). **X1** complete. Next: `START X2` when preparing a second LIVE theatre.
