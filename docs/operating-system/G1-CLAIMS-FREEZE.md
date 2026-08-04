# G1 — Claims Freeze Inventory

**Package:** G1 (Year-1 Build Plan)  
**Status:** Complete — 2026-08-02  
**Scope:** Safety, Home (incl. FAQ), About (+ Drive claim spillover where required)  
**Rule:** Marketing may only claim what we operate. Soften copy or ship capability — never leave a gap.

---

## 1. Verdict

Several marketing claims overreached operable product or ops reality.  
G1 freezes truth by **rewriting overclaims now** and listing items that stay **blocked until proven**.

---

## 2. Claim register

| # | Location | Claim | Operable? | Action |
|---|----------|-------|-----------|--------|
| C1 | Safety pillar | “Background checks” | **No** — no defined process | **REMOVED** — replaced with approval-before-online language |
| C2 | Home trust | “24/7 Support” | **No** — no staffed 24/7 SLA | **SOFTENED** — in-app + email help, no 24/7 |
| C3 | Home Stories | Named testimonials (Naledi, Thabo, Ayesha) | **No** — invented | **REMOVED** — no fabricated quotes (Marketing Playbook) |
| C4 | Home Download | Google Play / App Store buttons | **No** — not listed; links to `#download` | **REPLACED** — honest “use in browser” CTAs |
| C5 | Drive / Home | “Weekly payouts” as product promise | **Partial** — withdrawals on request exist | **SOFTENED** — withdraw when ready / on your schedule |
| C6 | Home safety | “One tap to someone you trust” | **Partial** — emergency contact save exists; not guaranteed one-tap from every screen | **SOFTENED** — save an emergency contact |
| C7 | Safety / Home / FAQ | Driver verification (licence, PDP, vehicle + admin) | **Yes** — upload + admin gate | **KEEP** |
| C8 | Safety / Home | Live tracking | **Yes** (prototype) — must stay true in P1 | **KEEP** — monitor in P1 |
| C9 | Safety / Home | Trip sharing | **Yes** (share action) | **KEEP** — verify in P3 |
| C10 | Safety | Emergency contact + call for help | **Yes** if framed as rider action | **KEEP** (already careful) |
| C11 | Home / About / Drive | Drivers keep 90% / platform 10% | **Yes** — commission bps 1000 | **KEEP** — ledger must stay aligned (P4) |
| C12 | Home / About | Cash + PayFast | **Partial** — PayFast may simulate if unconfigured | **KEEP** wording; **P4** must make prod truthful |
| C13 | Home FAQ | Food/parcel coming soon | **Yes** as roadmap | **KEEP** — G2 will restrain surface further |
| C14 | Home / About | Live / built for Mitchells Plain | **Yes** as launch theatre | **KEEP** |
| C15 | About Vision | Expand across SA | **Yes** as vision (Company OS §12) | **KEEP** — must not imply live national coverage |
| C16 | Safety | “Emergency assistance” title | **Risky** — sounds like we dispatch help | **SOFTENED** — “Emergency contact” |

---

## 3. Frozen rules (effective immediately)

1. **Never** claim background checks until a counsel-approved process exists.  
2. **Never** invent rider/driver stories.  
3. **Never** imply native store apps until listed.  
4. **Never** claim 24/7 support without a staffed SLA.  
5. **Never** claim geographic coverage beyond live communities.  
6. Safety language describes **tools and process**, not guaranteed personal safety.

---

## 4. Code / copy touched in G1

- `src/app/(marketing)/safety/page.tsx`  
- `src/app/(marketing)/page.tsx`  
- `src/app/(marketing)/about/page.tsx` (light tighten)  
- `src/app/(marketing)/drivers/page.tsx` (payout language)  
- `src/components/cab/MarketingBits.tsx` (`StoreButtons` honesty)

Full marketing redesign is **out of scope** (belongs to B2/B3). G1 only freezes truth.

---

## 5. Hand-off

| Next | Package |
|------|---------|
| G2 | Vertical stance in IA (Ride-first; restrained Food/Parcel/Business) |
| P1+ | Ride loop integrity — claims C8–C12 depend on this staying true |
| B3 | Fuller Safety/Drive polish after product integrity |

---

*End of G1 Claims Freeze*
