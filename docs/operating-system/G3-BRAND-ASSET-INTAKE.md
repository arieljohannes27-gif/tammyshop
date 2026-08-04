# G3 — Brand asset intake

**Package:** G3 (Year-1 Build Plan · Phase 0)  
**Status:** Complete — 2026-08-03 (interim logo)  
**Depends on:** Brand Bible (doc 02), B1 tokens  
**Scope:** Logo intake · Brand Bible usage rules · product + Expo icon wiring  
**Out of scope:** Full marketing redesign · changing colour system · waiting forever for a perfect final mark

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Brand asset present in repo | **Done** — interim SVG mark + lockup |
| Brand Bible §8 usage rules | **Done** — interim authorised + replace steps |
| In-product logo | **Done** — `BrandLogo` = mark + Sora wordmark |
| Web icons / PWA | **Done** — favicon, 192, 512, apple-touch |
| Expo customer + driver icons | **Done** — regenerated from mark |
| Official replace path documented | **Done** — overwrite + `npm run brand:generate` |

---

## 2. Interim mark (authorised)

**Concept:** Ink tile (tech confidence) · subtle map grid · mustard route · pin destination.

| Colour | Role in mark |
|--------|----------------|
| `#111111` | Tile / structure |
| `#FFC72C` | Route + pin (motion / action) |
| `#FFFFFF` | Reverse tile on dark chrome |

This is **temporary** until the founder uploads the official logo. It is still on-brand and shippable.

---

## 3. How to upload the official logo

1. Drop files into `apps/website/public/brand/`:
   - `mitchellscab-mark.svg` (required)
   - `mitchellscab-mark-on-dark.svg` (recommended)
   - `mitchellscab-logo.svg` (optional export lockup)
2. From repo root: `npm run brand:generate`
3. Edit Brand Bible §8 status → **Official**
4. Commit

`BrandLogo` and store icons pick up the new files automatically.

---

## 4. Code map

| Concern | Location |
|---------|----------|
| Assets | `apps/website/public/brand/` |
| Component | `apps/website/src/components/cab/BrandLogo.tsx` |
| Raster script | `scripts/generate-brand-rasters.mjs` |
| Brand Bible | [02-BRAND-BIBLE.md](./02-BRAND-BIBLE.md) §8 |

---

## 5. Next

Phase 0 complete (G1–G3). Remaining founder-directed: PayFast production keys, Y1-A depth, graduate Athlone, or new READY communities.
