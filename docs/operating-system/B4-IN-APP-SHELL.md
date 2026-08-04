# B4 — In-app Shell Consistency

**Package:** B4 (Year-1 Build Plan)  
**Status:** Complete — 2026-08-02  
**Depends on:** B1 tokens · B2/B3 marketing language  
**Scope:** Shared `CabShell` chrome · glossary · PageHeader on key rooms · human trip status in lists  
**Out of scope:** Full redesign of every admin table · Expo shell polish · new features

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Rider / driver / admin / ops share one shell | **Done** — `CabShell` |
| Foyer matches rooms (BrandLogo, mustard nav, silver canvas) | **Done** |
| Role + product title in chrome | **Done** — e.g. Rider · Ride |
| Glossary lock in nav | **Done** — Book · Rides · Places · Help · Drive · Documents · Earnings · Settings (A5) · Financials (A5) |
| Human status (not raw enums) in ride list | **Done** |
| Shared `PageHeader` on key pages | **Done** |

---

## 2. Shell contract

| Prop | Role |
|------|------|
| `homeHref` | Brand mark lands on role home (not marketing `/`) |
| `roleLabel` | Rider / Driver / Admin / Dispatch |
| `title` | Ride / Drive / Admin / Live map |
| `nav` | Mustard active pill · scroll on small screens |

---

## 3. Code

| Path | Change |
|------|--------|
| `components/cab/Shell.tsx` | BrandLogo chrome |
| `(customer\|driver\|admin\|ops)/layout.tsx` | Unified props |
| `customer/trips/page.tsx` | PageHeader · EmptyState · friendly status |
| Places / Help / Documents / Earnings / Admin overview | PageHeader (+ admin Skeleton) |

---

## 4. Glossary (locked)

| Say | Don’t say in chrome |
|-----|---------------------|
| Book / Rides / Places / Help | History / Favourites / Support (nav) |
| Drive | Home (driver tab) |
| Earnings / Settings | Wallet alone / Account / Profile (nav) |
| Financials | Analytics / BI / Reports (nav) |
| SafeJourney™ | Generic “safety tools” only on marketing |

---

## 5. Next

Year-1 Phase 2–3 + **A5** complete. Next: founder-directed Y1-A depth, PayFast live, or new authorised package.
