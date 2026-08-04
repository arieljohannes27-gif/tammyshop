# B2 — Marketing Slim

**Package:** B2 (Year-1 Build Plan)  
**Status:** Complete — 2026-08-02  
**Depends on:** B1 tokens · G1 claims · G2 vertical stance · SJ1 (SafeJourney link)  
**Scope:** Home conversion fork · cut non-feeding sections · nav/footer two CTAs  
**Out of scope:** Safety/Drive rewrite (B3) · in-app shell polish (B4) · new brand colours

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Home answers one question | **Done** — “Can I trust local mobility enough to act?” |
| Two conversions only | **Done** — Book a Ride · Become a Driver |
| Cut sections that fail the gate | **Done** — removed trust-card grid, how-to grid, driver pitch, safety grid, community, download, FAQ, duplicate CTAs |
| First viewport: brand + promise + CTAs + product | **Done** — MitchellsCAB hero signal + PhoneMockup |
| Verticals restrained | **Done** — no Food/Parcel pitch on Home (G2) |
| Nav/footer feed the fork | **Done** — both CTAs in header + footer |

---

## 2. Home shape (after)

```text
[ MitchellsCAB brand ]
[ One promise ]
[ Book a Ride | Become a Driver ]
[ Product visual ]
        ↓
[ One trust section → links to Safety / Drive / About ]
        ↓
[ Close: Book a Ride | Become a Driver ]
```

Removed from Home (detail lives on dedicated pages): multi-pillar card rows, FAQ accordion, store-download theatre, community filler, duplicate mid-page CTA blocks.

---

## 3. Code

| Surface | Path |
|---------|------|
| Home | `apps/website/src/app/(marketing)/page.tsx` |
| Nav / footer | `apps/website/src/components/cab/MarketingNav.tsx` |

Tokens unchanged (B1). Phone mockup retained as product visual (design system).

---

## 4. Explicit non-goals

- Rewriting `/safety` or `/drivers` copy (B3)  
- Inventing testimonials or app-store badges  
- National coverage claims  

---

## 5. Next

`START B4` — in-app shell consistency (rider / driver / admin).
