# B1 — Design Tokens Lock

**Package:** B1 (Year-1 Build Plan)  
**Status:** Complete — 2026-08-02  
**Depends on:** Docs 02–03 (Brand Bible + Design System)  
**Scope:** Colour + type + radius tokens; yellow = actions; blue = maps only  
**Out of scope:** Marketing slim (B2), Safety/Drive rewrite (B3), full shell polish (B4)

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Matte black / white / silver / mustard locked | **Done** — CSS `@theme` + `src/lib/design-tokens.ts` |
| Sora + Inter (Brand Bible) | **Superseded by B5** — Satoshi + Geist · [B5-TYPE-SYSTEM.md](./B5-TYPE-SYSTEM.md) |
| Yellow = actions | **Done** — primary buttons, live labels (`.mc-live`), routes |
| Blue = maps only | **Done** — `map-blue` for maps, place pin, focus rings; removed from CTAs/links/marketing washes |

---

## 2. Canonical tokens

| Token | Hex | Role |
|-------|-----|------|
| `ink` | `#111111` | Text, structure |
| `paper` | `#FFFFFF` | Primary canvas |
| `silver` | `#F5F5F7` | Secondary surfaces |
| `mustard` | `#FFC72C` | Primary actions, live, routes |
| `map-blue` | `#2D9CFF` | Maps, live location, a11y focus |
| `border` | `#E8E8ED` | Hairlines |
| `text-secondary` | `#6E6E73` | Supporting copy |
| `danger` / `success` | `#EF4444` / `#16A34A` | Destructive / confirmation only |

**Typography:** Display **Satoshi** · Body **Geist Sans** · Mono **Geist Mono** · tabular nums for fares/ETAs *(B5 — was Sora + Inter)*  
**Radius:** btn 18 · card 22 · input 16 · map 24

---

## 3. Code touchpoints

| File | Change |
|------|--------|
| `src/app/globals.css` | Token lock comments; `map-blue`; atmosphere without blue wash; `.mc-link` / `.mc-live` |
| `src/lib/design-tokens.ts` | JS constants for maps/components |
| `src/components/ui/index.tsx` | Accent button → ink (not blue); badges/stats mustard; focus uses `map-blue` |
| `src/components/cab/RideMap.tsx` | Uses `mapColors` tokens |
| Marketing / product surfaces | Replaced `text-accent-blue` links with `.mc-link`; live status → mustard |

**Legacy:** `--color-accent-blue` remains as alias of `map-blue` for gradual migration. Prefer `map-blue` in new code.

---

## 4. Rules for later packages

- **B2/B3:** Do not introduce purple themes, full-bleed yellow sections, or blue primary CTAs.
- **B2 complete** — Home conversion slim; see [B2-MARKETING-SLIM.md](./B2-MARKETING-SLIM.md).
- **B3 complete** — Safety & Drive operable claims; see [B3-SAFETY-DRIVE-TRUTH.md](./B3-SAFETY-DRIVE-TRUTH.md).
- **B4 complete** — in-app shell; see [B4-IN-APP-SHELL.md](./B4-IN-APP-SHELL.md).
- **G3:** Logo intake does not change these tokens without Brand Bible amendment.
- **B5:** Type stack amended (Satoshi + Geist) — colours unchanged; see [B5-TYPE-SYSTEM.md](./B5-TYPE-SYSTEM.md).
- Vertical accents beyond this system are forbidden without Brand Bible amendment (Design System §8).

---

## 5. Explicit non-goals (this package)

- No homepage section cuts or conversion rewrite (**done in B2**)  
- No Safety/Drive copy overhaul (**done in B3**)  
- No rider/driver shell redesign (**done in B4**)  

---

*End of B1*
