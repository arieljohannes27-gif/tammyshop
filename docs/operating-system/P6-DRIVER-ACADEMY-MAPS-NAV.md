# Product review — Discoverability, Maps & Driver Academy

**Author:** Senior Product  
**Date:** 2026-08-06  
**Status:** Implemented (web driver chrome + Academy + Google maps path)

---

## Honest diagnosis (why it felt unchanged)

### 1. Maps feel fake — because they *are* illustrative

`RideMap` is a **hand-drawn SVG street sketch**, not Google Maps tiles.  
Server-side Google (Places / Directions) may return real ETAs and polylines, but the **visual layer never paints real roads**. That is the #1 trust break for a mobility product.

**Decision:** Ship a real Google Maps renderer when `NEXT_PUBLIC_GOOGLE_MAPS_WEB_KEY` (or `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`) is set. Keep SVG only as offline/dev fallback, labelled as preview.

### 2. Screens feel missing — navigation IA is weak

Earnings **exists** at `/driver/earnings` and is in the top pill strip — but:

- Top horizontal pills scroll away on mobile  
- Drive home already shows “today’s earnings,” so full Earnings feels optional  
- **No Trips list** in nav (only trip-by-id)  
- Documents / Settings / Help compete with core jobs  

**Decision:** Driver **bottom tab bar** (thumb reach):  
**Drive · Trips · Earnings · Academy · Profile**  
Documents moves under Profile. Help stays under Profile.

### 3. DS2 polish ≠ new product surface

Book spine + cockpit improved hierarchy, but didn’t add Academy / real maps / trip history. Perception of “not much changed” is fair.

---

## Driver Academy — product judgment

| Question | Answer |
|----------|--------|
| Faster / Safer / Easier? | **Safer + Easier earnings** (if tied to clear incentives) |
| Risk | Training walls that block driving feel like Uber bureaucracy |
| Mitigate | Academy is **optional unlock for bonuses/badges**, not a gate to go online (PDP/docs remain the gate) |
| Rider value | Badges on matching driver card = trust signal |
| Driver value | “Earn more when you complete courses” = incentive engine alignment (DS2 §6.5) |

**Scope v1**

1. Top/bottom nav entry: **Academy**  
2. Modules with short lessons + simple multiple-choice quizzes  
3. Pass → earn badge  
4. Badges on driver Profile + on rider’s live trip / matching driver card  
5. Copy: completing courses can unlock bonus eligibility (wire to incentive messaging; hard bonus rules can follow)

**Content note:** Founder message referenced “the following” course material but none was attached. v1 modules are seeded from MitchellsCAB safety/ops standards (docs, SafeJourney, earnings fairness, app request UX). Replace copy anytime without schema change.

---

## Out of scope this slice

- Expo native rewrite  
- Mandatory academy before online  
- Video LMS  
- Dispatch/Admin academy CMS (content is code-seeded for v1)
