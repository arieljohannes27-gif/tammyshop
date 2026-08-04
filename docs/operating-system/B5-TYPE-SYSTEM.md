# B5 — Type System Refresh (Satoshi + Geist)

**Package:** B5 (founder-directed brand amendment)  
**Status:** Complete — 2026-08-03  
**Authorised:** Founder confirmed option **1** (Satoshi display + Geist body) on 2026-08-03  
**Depends on:** Brand Bible · Design System · B1 tokens  
**Scope:** Replace Sora + Inter with **Satoshi** (display / wordmark) + **Geist Sans** (body / UI) + **Geist Mono** (codes / plates)  
**Out of scope:** Colour token changes · layout redesign · Expo font bundles (follow-on) · Satoshi Variable/Black files (Medium + Bold sufficient for V1)

---

## 1. Why

| Principle | Answer |
|-----------|--------|
| Why? | Inter reads as generic SaaS; the stack must signal **mobility technology** |
| Who? | Riders, drivers, admins — every surface |
| Trust? | Clearer product voice; wordmark gains engineered character |
| 1M users? | Self-hosted Satoshi + npm Geist; no runtime CDN for brand type |

Amends Brand Bible §7 and Design System §2.2. **B1 colour lock unchanged.**

---

## 2. Canonical stack (post-B5)

| Role | Face | Source |
|------|------|--------|
| Display / headings / wordmark | **Satoshi** | Fontshare · self-hosted woff2 |
| Body / UI | **Geist Sans** | `geist` npm · `geist/font/sans` |
| Mono (plates, refs, IDs) | **Geist Mono** | `geist/font/mono` |
| Numbers | Tabular figures | CSS `font-variant-numeric: tabular-nums` |

**Retired:** Sora · Inter (Google Fonts).

---

## 3. Definition of done

| # | Requirement | Result |
|---|-------------|--------|
| 1 | Brand Bible §7 updated | **Done** |
| 2 | Design System §2.2 updated | **Done** |
| 3 | Root layout loads Satoshi + Geist | **Done** |
| 4 | CSS `--font-sans` / `--font-display` / `--font-mono` | **Done** |
| 5 | Colour tokens untouched | **Done** |
| 6 | LICENSE note for Satoshi | **Done** — `src/fonts/satoshi/LICENSE.txt` |

---

## 4. Code map

| Path | Role |
|------|------|
| `apps/website/src/app/layout.tsx` | `localFont` Satoshi + GeistSans + GeistMono |
| `apps/website/src/fonts/satoshi/*.woff2` | Medium (500) · Bold (mapped 600–800) |
| `apps/website/src/app/globals.css` | Token CSS variables |
| `apps/website/package.json` | `geist` dependency |

---

## 5. Usage rules

- Headings, CTAs with `font-display`, BrandLogo wordmark → **Satoshi**
- Body copy, forms, tables → **Geist Sans** (`font-sans`)
- Plates, share tokens, audit codes → `font-mono` (Geist Mono)
- Do not reintroduce Inter/Sora without a Brand Bible amendment

---

## 6. Follow-ons (not B5)

| Item | Later |
|------|--------|
| Satoshi Variable / Black woff2 for true 900 | Optional polish |
| Expo customer/driver font parity | A4 follow-on |
| Admin nav collapse | Shell package |

---

## 7. Hand-off

**B5 complete.** Next: founder-directed PayFast live, Y1-A depth, or new package.

---

*End of B5*
