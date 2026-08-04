# 02 — Brand Bible

**Product:** MitchellsCAB  
**Version:** 1.0  
**Status:** Source of truth — founder-approved 2026-08-02

---

## 1. Brand essence

**MitchellsCAB designs confidence.**

We are a mobility technology platform for South African communities — starting in Mitchells Plain.

We are **modern, trustworthy, growing, local, and technically serious.**

We are **not** a taxi brand, a logistics brochure, or a generic startup template.

---

## 2. Mission (brand voice)

Build South Africa’s most trusted local mobility platform.

---

## 3. Brand personality

| We are | We are not |
|--------|------------|
| Friendly | Loud |
| Smart | Clever for its own sake |
| Calm | Aggressive |
| Reliable | Flashy |
| Helpful | Corporate |
| Confident | Arrogant |
| Local | Touristy / fake community |
| Innovative | Gimmicky |

**Feeling after a visit:**  
“This company is modern. This company is trustworthy. This company is growing. This company belongs to our community. This company understands technology.”

---

## 4. Positioning

**Category:** Mobility technology platform  
**First product:** Ride hailing  
**Differentiator:** Trust + simplicity + fairness (90% to drivers) + community-first UX  
**Enemy:** Uncertainty, friction, opaque pricing, disrespect

**One-line:**  
*Community mobility that feels effortless.*

---

## 5. Verbal identity

### Tone

- Plain language
- Short sentences
- Warm without slang overload
- Technical precision without jargon walls

### Prefer

| Instead of | Say |
|------------|-----|
| Create booking | Book a Ride |
| Submit application | Become a Driver |
| Passenger | Rider |
| Execute payment | Pay |
| Utilise | Use |

### Never

- Hype claims we cannot prove
- Fear-based marketing
- Feature dumps on the homepage
- “Disrupt” / “synergy” / empty startup speak

---

## 6. Visual identity principles

The brand must feel like a **premium technology company**.

Not:

- Taxi company site
- Logistics warehouse aesthetic
- Fashion / hotel luxury
- Law firm
- Editorial magazine
- Purple SaaS template
- Overdecorated startup landing page

### Colour roles

| Colour | Hex | Role |
|--------|-----|------|
| Matte Black | `#111111` | Confidence, headlines, structure |
| White | `#FFFFFF` | Primary canvas, trust, space |
| Silver Grey | `#F5F5F7` | Calm sections, surfaces |
| Mustard Yellow | `#FFC72C` | **Actions only** — buttons, routes, live, highlights |
| Accent Blue | `#2D9CFF` | **Maps & live tracking only** |

**Rules:**

- Never paint entire sections yellow.
- Blue never used as a primary brand colour for buttons or marketing blocks.
- White is the default canvas. Black creates confidence. Grey creates calm. Yellow creates motion.

---

## 7. Typography direction

Typography must communicate:

**Technology · Movement · Confidence · Friendliness · Modernity**

Avoid type that feels like:

- Luxury hotels
- Fashion brands
- Law firms
- Editorial magazines (high-contrast serifs)

### Recommended system (canonical)

| Role | Recommendation | Why |
|------|----------------|-----|
| Display / Headings / Wordmark | **Satoshi** | Geometric neo-grotesque — tech with brand character (Fontshare) |
| Body / UI | **Geist Sans** | Product-grade clarity; signals software platform |
| Mono | **Geist Mono** | Plates, refs, trip IDs |
| Numbers (fares, ETA) | Tabular figures | Alignment, calm precision |

**Retired (B5, 2026-08-03):** Sora + Inter — Inter read as generic SaaS; replaced for technology signal.

**Do not** use serif display faces for brand marketing. They read as editorial/luxury, not mobility tech.

---

## 8. Logo usage

**Status (G3):** Interim brand mark shipped 2026-08-03. Replace with the official asset when ready — no UI redesign required.

### Files

| Asset | Path |
|-------|------|
| In-product mark (ink) | `apps/website/public/brand/mitchellscab-mark.svg` |
| Mark on dark | `apps/website/public/brand/mitchellscab-mark-on-dark.svg` |
| Export lockup | `apps/website/public/brand/mitchellscab-logo.svg` |
| Component | `BrandLogo` — mark + **Mitchells**/**CAB** wordmark (**Satoshi**, B5) |

### Rules

- Primary: ink mark + wordmark on white / silver
- Reverse: light mark (`mark-on-dark`) + white wordmark on matte black
- Clear space: ≥ ¼ mark height around the lockup
- Mustard (`#FFC72C`) only on the route/pin and **CAB** letters — never recolour the whole mark yellow
- Never stretch, add drop shadows, or place on busy photography without a calm scrim
- Do not invent new logo colours outside this Bible

### Replacing with the official logo

1. Overwrite the SVGs in `public/brand/` (same filenames).
2. Run `npm run brand:generate` to refresh PNGs / Expo icons.
3. Update this section’s status line to **Official**.

Until official upload: the interim mark (map grid + mustard route + pin) is authorised for product, marketing, and stores.

---

## 9. Imagery

Prefer:

- Real community context (when ethically captured)
- Clean vehicles, verified-feeling drivers
- Product UI that shows certainty (map, ETA, driver)

Avoid:

- Generic stock “happy city” clichés
- Aggressive nightlife taxi tropes
- Cluttered collages

Maps: dark calm map surfaces, mustard routes, blue driver/live pins, black destination marks.

---

## 10. Motion brand

Motion communicates **purpose**, not spectacle.

- Buttons: soft lift
- Status: clear transitions
- Maps: route draw with meaning
- Never: bouncing chaos, confetti, gratuitous parallax

---

## 11. Brand conversion goals (marketing)

Only two primary conversions:

1. **Book a Ride**
2. **Become a Driver**

Everything else builds trust.

---

## 12. Long-term brand expansion

### Products

As food, parcel, and business launch, the **MitchellsCAB** master brand stays constant. Verticals are products under the platform — not new personalities that fracture trust.

### Geography

Brand scales with the three-year expansion plan (Company OS §12):

1. Mitchells Plain — home and proof  
2. Greater Cape Town — metro trust  
3. Western Cape — regional presence  
4. Greater South Africa — national mobility platform  

At every stage the feeling must remain: modern, trustworthy, growing, community-owned, technologically serious — never a generic national taxi advert that forgot where we started.
