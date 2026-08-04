# G2 — Vertical Stance (Ride-first)

**Package:** G2 (Year-1 Build Plan)  
**Status:** Complete — 2026-08-02  
**Depends on:** G1 Claims Freeze  
**Source:** Year-1 §4 + Information Architecture

---

## 1. Decision (locked)

| Stance | Choice |
|--------|--------|
| Equal product cards for Food / Parcel / Business | **No** |
| Hidden completely | Allowed; not required |
| **Restrained roadmap** | **Yes — applied** |

Ride is the only live public product. Other verticals exist in architecture and roadmap docs — not as competing marketing products.

---

## 2. What changed

| Surface | Before | After |
|---------|--------|--------|
| Primary nav | Already Ride-first (Home/About/Drive/Safety) | Unchanged |
| Home “Services” | Equal cards Ride / Food / Parcel | **Ride today** + one “What’s next” paragraph |
| Footer | Company + Services (Food/Parcel) + Get started | Company + Get started; roadmap footnote only |
| `/food` `/parcel` `/business` | Architecture showcases | Slim honest “not live” + Book / Drive CTAs only |
| ComingSoonBanner | Custom CTA (e.g. Talk to us) | Always **Book a Ride** + **Become a Driver** |
| FAQ (Home) | “Coming soon” soft sell | Explicit: not yet; after Ride trust |

`src/lib/services.ts` remains the **architecture catalogue** for engineering — not a marketing IA source for equal cards.

---

## 3. Public rules (frozen)

1. Do not put Food / Parcel / Business in primary nav until live.  
2. Do not give coming-soon verticals equal visual weight to Ride.  
3. No “Order now,” menus, or fake fulfilment CTAs.  
4. Deep links to `/food` etc. may remain for honesty if discovered — they must redirect attention to Ride/Drive.  
5. Architecture and Product docs still plan multi-vertical — marketing does not pretend they ship today.

---

## 4. Hand-off

| Next | Package |
|------|---------|
| G3 | Brand asset intake (logo) — **Done** interim · [G3-BRAND-ASSET-INTAKE.md](./G3-BRAND-ASSET-INTAKE.md) |
| **P1** | Rider loop harden — first product integrity package |

---

*End of G2*
