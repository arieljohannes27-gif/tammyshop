# 03 — Design System

**Product:** MitchellsCAB  
**Version:** 1.0  
**Status:** Source of truth (spec) — founder-approved 2026-08-02  
**Note:** This document defines the system. **B1 (2026-08-02)** locked CSS/JS tokens to these values; marketing layout work remains B2+. Prototype pixels outside tokens are still not authoritative for product claims.

---

## 1. Purpose

A single design system so MitchellsCAB feels like **one technology company** across marketing, rider, driver, and ops surfaces.

Consistency over novelty. Clarity over decoration.

---

## 2. Foundations

### 2.1 Colour tokens

| Token | Value | Usage |
|-------|-------|-------|
| `ink` | `#111111` | Text, icons (default), structure |
| `paper` | `#FFFFFF` | Primary background |
| `silver` | `#F5F5F7` | Secondary surfaces, section bands |
| `mustard` | `#FFC72C` | Primary actions, live badges, routes |
| `map-blue` | `#2D9CFF` | Maps, live location only |
| `border` | `#E8E8ED` | Hairlines when needed |
| `text-secondary` | `#6E6E73` | Supporting copy |
| `danger` | `#EF4444` | Destructive only |
| `success` | `#16A34A` | Confirmation only |

**Forbidden:** Purple brand themes, neon glow stacks, full-bleed yellow sections, blue primary CTAs.

### 2.2 Typography

| Role | Font | Weight | Notes |
|------|------|--------|-------|
| Display | Satoshi | 500–800 | Tight tracking (~-0.04em to -0.06em) · B5 |
| Body | Geist Sans | 400–500 | Comfortable line-height 1.5–1.6 · B5 |
| Label | Geist Sans / Satoshi | 500–600 | Small caps sparingly for eyebrows |
| Mono | Geist Mono | 400–500 | Plates, refs, codes |
| Numeric | Tabular | — | Fares, ETAs, distances |

**B5 (2026-08-03):** Replaced Sora + Inter. See [B5-TYPE-SYSTEM.md](./B5-TYPE-SYSTEM.md).

### 2.3 Radius

| Element | Radius |
|---------|--------|
| Buttons | 18px |
| Cards / panels | 22px |
| Inputs | 16px |
| Maps | 24px |
| iPhone / device frames | Platform-accurate |

### 2.4 Elevation

- Cards float with **soft** shadow (low opacity black)
- No multi-layer neon shadows
- Hover: slight lift (+2–4px) + shadow deepen

### 2.5 Spacing

- Prefer large whitespace over dense blocks
- Section vertical rhythm: generous (e.g. 96–128px desktop)
- One idea per section

---

## 3. Components (behavioural contracts)

### 3.1 Primary button

- Mustard fill, black text
- Height ~56px (thumb-friendly)
- Soft mustard-tinted shadow
- Hover: lift
- Press: slight compress
- Label: verb-first (“Book a Ride”)

### 3.2 Secondary button

- White / paper, thin black border, black text
- Hover: silver fill
- Never competes visually with primary on the same row unless hierarchy is intentional (primary + secondary pair is allowed)

### 3.3 Inputs

- Minimal labels
- Ask only necessary fields
- Clear focus ring using `map-blue` at low opacity (accessibility), not as brand flood

### 3.4 Cards

- Used when they aid scanning or interaction
- Not decorative wrappers for everything
- Soft shadow; borders optional

### 3.5 Navigation

- Sticky, calm, blur ok
- Few links
- Persistent: **Book a Ride** + **Log in**
- No mega-menus

### 3.6 Maps

- Rounded 24px
- Dark calm base preferred for product maps
- Mustard route
- Blue live/driver
- Black destination

---

## 4. Layout principles

1. White primary canvas  
2. One headline, one supporting line, one primary action in heroes  
3. Mobile-first; large touch targets (≥44px)  
4. Hide complexity until needed  
5. Skeleton loaders over spinners where wait > ~300ms  

---

## 5. Motion system

| Pattern | Use |
|---------|-----|
| Button lift | Affordance |
| Route draw | Map meaning |
| Fade/slide ≤300ms | Page/section presence |
| Count-up (rare) | Metrics only if they build trust |

No ornamental motion.

---

## 6. Iconography

- Lucide (or equivalent thin geometric set)
- Consistent stroke
- Never emoji as UI icons in product chrome

---

## 7. Accessibility

- High contrast text on paper/ink
- Visible focus states
- Keyboard operable flows
- Don’t rely on colour alone for status

---

## 8. Multi-product readiness

Shared tokens and components across:

- Ride
- Food (future)
- Parcel (future)
- Business (future)

Vertical-specific colour **accents beyond the system are forbidden** without Brand Bible amendment.

---

## 9. Prototype vs system

The experimental codebase may diverge.  
**When UI work resumes**, reconcile code to this document — not the reverse.
