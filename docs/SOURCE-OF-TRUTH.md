# MitchellsCAB — Documentation Source of Truth

**Status:** Canonical — **founder-approved 2026-08-02**  
**Effective:** 2026-08-02  
**Rule:** The codebase is an experimental prototype. These documents are the source of truth until formally revised.

**North star:** [13 — Product & Architecture Directive](./operating-system/13-PRODUCT-ARCHITECTURE-DIRECTIVE.md)  
Implementation proceeds only via authorised packages (Year-1 Build Plan + Architecture packages).

---

## Approval

| Item | Date |
|------|------|
| Docs 01–10 + three-year expansion plan | 2026-08-02 |
| Year-1 Build Plan (doc 11) | 2026-08-02 |
| Platform Architecture Upgrade (doc 12) + Journey Engine | 2026-08-02 |
| Product & Architecture Directive (doc 13) | 2026-08-02 — **approved** (`1` / APPROVE DIRECTIVE) |
| DS2 Mobility Product Design | 2026-08-06 — **approved** (`APPROVE DS2`) |

**Next:** DS3 Phase 0 → 1 (PDS kit → Customer book). PayFast host cutover when ready ([PF-PAYFAST-LAUNCH.md](./operating-system/PF-PAYFAST-LAUNCH.md)).

**G1–G3 + P1–P5 + B1–B8 + A0–A5 + F1 + I1 + SJ1 + X1–X3 + Y1A + L1 + R1 + D1 + DS2 complete.**  

**PayFast launch:** brand host is `https://mitchellscab.vercel.app`. Keep `NEXT_PUBLIC_APP_URL` equal to the **public** production origin PayFast can reach (no Deployment Protection wall). `payments.productionSafe: true` (sandbox). Smoke-test card pay; later `PAYFAST_SANDBOX=false` for live money. See [PF-FINISH-CHECKLIST.md](./operating-system/PF-FINISH-CHECKLIST.md).

---

## Document index

| # | Document | Path |
|---|----------|------|
| 01 | Company Operating System *(incl. 3-year expansion)* | [01-COMPANY-OPERATING-SYSTEM.md](./operating-system/01-COMPANY-OPERATING-SYSTEM.md) |
| 02 | Brand Bible | [02-BRAND-BIBLE.md](./operating-system/02-BRAND-BIBLE.md) |
| 03 | Design System | [03-DESIGN-SYSTEM.md](./operating-system/03-DESIGN-SYSTEM.md) |
| 04 | Product Principles | [04-PRODUCT-PRINCIPLES.md](./operating-system/04-PRODUCT-PRINCIPLES.md) |
| 05 | UX Principles | [05-UX-PRINCIPLES.md](./operating-system/05-UX-PRINCIPLES.md) |
| 06 | Software Architecture | [06-SOFTWARE-ARCHITECTURE.md](./operating-system/06-SOFTWARE-ARCHITECTURE.md) |
| 07 | Information Architecture | [07-INFORMATION-ARCHITECTURE.md](./operating-system/07-INFORMATION-ARCHITECTURE.md) |
| 08 | Marketing Playbook | [08-MARKETING-PLAYBOOK.md](./operating-system/08-MARKETING-PLAYBOOK.md) |
| 09 | Legal & Compliance | [09-LEGAL-AND-COMPLIANCE.md](./operating-system/09-LEGAL-AND-COMPLIANCE.md) |
| 10 | Engineering Standards | [10-ENGINEERING-STANDARDS.md](./operating-system/10-ENGINEERING-STANDARDS.md) |
| 11 | Year-1 Build Plan | [11-YEAR-1-BUILD-PLAN.md](./operating-system/11-YEAR-1-BUILD-PLAN.md) |
| 12 | Platform Architecture Upgrade *(+ Journey Engine)* | [12-PLATFORM-ARCHITECTURE-UPGRADE.md](./operating-system/12-PLATFORM-ARCHITECTURE-UPGRADE.md) |
| **13** | **Product & Architecture Directive** *(north star)* | [13-PRODUCT-ARCHITECTURE-DIRECTIVE.md](./operating-system/13-PRODUCT-ARCHITECTURE-DIRECTIVE.md) |

## Companion

| Document | Path |
|----------|------|
| Gap analysis vs directive (pre-A4) | [13-GAP-ANALYSIS.md](./operating-system/13-GAP-ANALYSIS.md) |
| Prototype review (vs philosophy) | [00-PROTOTYPE-REVIEW.md](./operating-system/00-PROTOTYPE-REVIEW.md) |
| G1 Claims freeze | [G1-CLAIMS-FREEZE.md](./operating-system/G1-CLAIMS-FREEZE.md) |
| G2 Vertical stance | [G2-VERTICAL-STANCE.md](./operating-system/G2-VERTICAL-STANCE.md) |
| P1 Rider loop | [P1-RIDER-LOOP.md](./operating-system/P1-RIDER-LOOP.md) |
| P2 Driver loop | [P2-DRIVER-LOOP.md](./operating-system/P2-DRIVER-LOOP.md) |
| P3 Trust primitives | [P3-TRUST-PRIMITIVES.md](./operating-system/P3-TRUST-PRIMITIVES.md) |
| P4 Payments | [P4-PAYMENTS.md](./operating-system/P4-PAYMENTS.md) |
| P5 Admin & ops | [P5-ADMIN-OPS.md](./operating-system/P5-ADMIN-OPS.md) |
| B1 Design tokens | [B1-DESIGN-TOKENS.md](./operating-system/B1-DESIGN-TOKENS.md) |
| A1 Domain ports | [A1-DOMAIN-PORTS.md](./operating-system/A1-DOMAIN-PORTS.md) |
| A2 Journey schema | [A2-JOURNEY-SCHEMA.md](./operating-system/A2-JOURNEY-SCHEMA.md) |
| A3 Monorepo | [A3-MONOREPO.md](./operating-system/A3-MONOREPO.md) |
| F1 Feature flags | [F1-FEATURE-FLAGS.md](./operating-system/F1-FEATURE-FLAGS.md) |
| I1 Identity Bearer | [I1-IDENTITY.md](./operating-system/I1-IDENTITY.md) |
| A4 Expo shells | [A4-EXPO-SHELLS.md](./operating-system/A4-EXPO-SHELLS.md) |
| A5 Ops finance & driver account | [A5-OPS-FINANCE-ACCOUNT.md](./operating-system/A5-OPS-FINANCE-ACCOUNT.md) |
| SJ1 SafeJourney™ | [SJ1-SAFEJOURNEY.md](./operating-system/SJ1-SAFEJOURNEY.md) |
| B2 Marketing slim | [B2-MARKETING-SLIM.md](./operating-system/B2-MARKETING-SLIM.md) |
| B3 Safety & Drive truth | [B3-SAFETY-DRIVE-TRUTH.md](./operating-system/B3-SAFETY-DRIVE-TRUTH.md) |
| B4 In-app shell | [B4-IN-APP-SHELL.md](./operating-system/B4-IN-APP-SHELL.md) |
| B5 Type system (Satoshi + Geist) | [B5-TYPE-SYSTEM.md](./operating-system/B5-TYPE-SYSTEM.md) |
| B6 Home cinema | [B6-HOME-CINEMA.md](./operating-system/B6-HOME-CINEMA.md) |
| B7 Rider live trip chrome | [B7-RIDER-LIVE-CHROME.md](./operating-system/B7-RIDER-LIVE-CHROME.md) |
| B8 Company & story surface | [B8-COMPANY-STORY-SURFACE.md](./operating-system/B8-COMPANY-STORY-SURFACE.md) |
| L1 Location Engine | [L1-LOCATION-ENGINE.md](./operating-system/L1-LOCATION-ENGINE.md) |
| R1 Ride classes | [R1-RIDE-CLASSES.md](./operating-system/R1-RIDE-CLASSES.md) |
| D1 Driver profile | [D1-DRIVER-PROFILE.md](./operating-system/D1-DRIVER-PROFILE.md) |
| DS2 Mobility product design | [DS2-MOBILITY-PRODUCT-DESIGN.md](./operating-system/DS2-MOBILITY-PRODUCT-DESIGN.md) |
| DS3 One platform design (Customer·Driver·Dispatch·Admin) | [DS3-ONE-PLATFORM-DESIGN.md](./operating-system/DS3-ONE-PLATFORM-DESIGN.md) |
| Y1A Ride demo day | [Y1A-RIDE-DEMO-DAY.md](./operating-system/Y1A-RIDE-DEMO-DAY.md) |
| G3 Brand asset intake | [G3-BRAND-ASSET-INTAKE.md](./operating-system/G3-BRAND-ASSET-INTAKE.md) |
| X1 Multi-community | [X1-MULTI-COMMUNITY.md](./operating-system/X1-MULTI-COMMUNITY.md) |
| X2 City-launch checklist | [X2-CITY-LAUNCH-CHECKLIST.md](./operating-system/X2-CITY-LAUNCH-CHECKLIST.md) |
| X3 Next community pilot | [X3-NEXT-COMMUNITY-PILOT.md](./operating-system/X3-NEXT-COMMUNITY-PILOT.md) |
| PF PayFast launch | [PF-PAYFAST-LAUNCH.md](./operating-system/PF-PAYFAST-LAUNCH.md) |

## Three-year geographic ladder (summary)

```text
Year 1  →  Mitchells Plain → Cape Flats → greater Cape Town metro
Year 2  →  Cape Town depth + Western Cape corridors
Year 3  →  Greater South Africa (selected metros)
```

Full gates, non-negotiables, and claim rules: [Company OS §12](./operating-system/01-COMPANY-OPERATING-SYSTEM.md#12-three-year-expansion-plan).

## First principles (always)

Before any decision, ask:

1. Why does this exist?
2. Who is it serving?
3. Does it make life simpler?
4. Does it create trust?
5. Would we still build this at one million users?

If any answer is no — rethink it.

## Prototype note

Legacy files such as `docs/DESIGN-SYSTEM.md`, `docs/WIREFRAMES.md`, and `docs/MITCHELLSCAB-SOFTWARE-ARCHITECTURE.md` are historical / experimental. Prefer the operating-system set above.
