# 01 — Company Operating System

**Product:** MitchellsCAB  
**Classification:** Internal — founders, product, engineering, ops  
**Version:** 1.1  
**Status:** Source of truth — founder-approved 2026-08-02

---

## 1. What we are

MitchellsCAB is **not** a taxi company.

MitchellsCAB is a **mobility technology platform**.

Ride hailing is our **first product**, not our entire identity.

From day one the platform is designed to support:

- Ride hailing
- Food delivery
- Parcel delivery
- Business deliveries
- Community commerce

These products share infrastructure (identity, community, payments, trust, support) while remaining **modular** so each can evolve without collapsing the others.

---

## 2. Mission

**Build South Africa’s most trusted local mobility platform.**

We win through:

- Trust
- Simplicity
- Fairness
- Outstanding user experience

We do not win by copying feature lists from global competitors.

---

## 3. Vision (horizon)

1. **Own trust in Mitchells Plain** — reliability people feel in their bones.  
2. **Own greater Cape Town** — community by community across the metro.  
3. **Expand across the Western Cape** — corridors and towns where trust can be operated.  
4. **Become a national platform** — selected metros across greater South Africa.  
5. **Multi-vertical mobility** — ride, food, parcel, business, and community commerce on one platform.

Every near-term decision must still make sense when we have **one million users**.

Geographic expansion detail lives in **§12 Three-year expansion plan**.

---

## 4. Who we serve

| Stakeholder | Job to be done | Non-negotiable |
|-------------|----------------|----------------|
| Rider | Get somewhere safely, simply, affordably | Certainty, clarity, respect |
| Driver / courier | Earn fairly with flexible hours | Transparent pay, low friction |
| Restaurant / shop (future) | Reach local customers | Clear fees, reliable fulfilment |
| Business (future) | Move people or goods for work | Billing, controls, SLAs |
| Community | Safer, fairer local mobility | Belonging, not extraction |
| Operators (admin/ops) | Keep the network healthy | Tools that reduce chaos |

---

## 5. How we decide

### Gate questions (mandatory)

1. **Why does this exist?**  
2. **Who is it serving?**  
3. **Does it make life simpler?**  
4. **Does it create trust?**  
5. **Would we still build this at 1M users?**

If any answer is weak — stop.

### Decision rules

- Never add a feature because Uber / Bolt / elsewhere has it.
- Only build what solves a **real customer problem** we can name.
- Prefer fewer, sharper products over a crowded surface.
- Prefer long-term trust over short-term conversion tricks.
- Prefer deleting complexity over hiding it poorly.

---

## 6. Operating principles

| Principle | Meaning in practice |
|-----------|---------------------|
| Trust first | Verification, transparency, calm UX before growth hacks |
| Fairness | Drivers keep a clear majority of fares; fees are visible |
| Local first | Design for SA realities: cash, PayFast, PDP, load-shedding, community |
| Modular platform | Shared core; verticals plug in without redesigning the company |
| Quality bar | Ship less, but make what ships feel inevitable |
| Human language | Speak like neighbours, not like a corporate brochure |

---

## 7. Business model (core)

| Party | Economics |
|-------|-----------|
| Rider / customer | Pays trip or delivery fare |
| Driver / courier | Keeps **90%** of completed fare (platform takes **10%**) |
| Platform | Commission on completed jobs only |
| Future | Business accounts, priority placement, B2B — only after core trust is excellent |

No inventory POS. No shop-subscription distraction. Revenue follows mobility marketplace logic.

---

## 8. Roles in the company (product roles)

| Role | Owns |
|------|------|
| Rider / Customer | Booking, tracking, payment, rating |
| Driver / Courier | Supply, documents, online state, completion |
| Dispatcher / Ops | Exceptions, live network health |
| Support | Tickets, disputes, trust recovery |
| Admin | Approvals, community config, integrity |
| Super Admin | Platform-wide policy, security, multi-community |

---

## 9. What we will not become

- A loud “taxi website”
- A logistics brochure site
- A feature museum
- A clone of any global app’s skin
- A company that trains users because the product is confusing

---

## 10. Source of truth hierarchy

1. This Operating System + Brand / Product / UX docs  
2. Architecture & Engineering standards  
3. Explicitly authorised implementation tickets  
4. Prototype code (reference only)

**Code never outranks philosophy.**

---

## 11. Change control

Amendments require written founder / product owner approval.  
Date and version every change.  
Do not silently redefine the mission mid-sprint.

---

## 12. Three-year expansion plan

MitchellsCAB grows **geography after trust**, not geography for vanity.  
We expand **community by community**, with operable supply, support, and safety — never a map painted for press.

**North star:** Start as the most trusted local mobility platform in Mitchells Plain → become Cape Town’s → then Western Cape’s → then a leading national South African mobility platform.

### Expansion ladder (locked)

```text
Year 1  →  Mitchells Plain → Cape Flats → greater Cape Town metro
Year 2  →  Whole of Cape Town depth + Western Cape corridors
Year 3  →  Greater South Africa (selected metros)
```

Verticals (food, parcel, business, commerce) may start in mature communities on this ladder; they do **not** replace geographic discipline.

---

### Year 1 — Own Cape Town’s trust base (≈ 0–12 months)

**Primary theatre:** Mitchells Plain, then adjacent Cape Flats communities, then greater Cape Town metro coverage where density and driver supply allow.

| Phase | Focus | Exit criteria before next phase |
|-------|--------|----------------------------------|
| Y1-A | Mitchells Plain ride product live | Reliable match times, high completion, fair payouts working, support that recovers trust |
| Y1-B | Adjacent Cape Flats communities | Same trust metrics in each new community; ops capacity not stretched thin |
| Y1-C | Greater Cape Town metro expansion | Contiguous service areas; city-wide brand recognition starting; Ride still the hero product |

**Year 1 product stance**

- Ride is the only public hero product.  
- Food / parcel / business may be **architected and piloted** only where Ride trust is already proven.  
- Marketing still sells **Book a Ride** and **Become a Driver** — not national ambition.

**Year 1 success looks like**

- People in Mitchells Plain (and then Cape Town communities we enter) say: *this company is trustworthy and local*.  
- Drivers stay because earnings and tools are fair and clear.  
- We could explain every community on the map: why we are there, and who operates trust there.

---

### Year 2 — Cape Town depth + Western Cape (≈ 12–24 months)

**Primary theatre:** Full operable depth across greater Cape Town, then Western Cape corridors and towns we can staff with drivers, verification, and support.

| Phase | Focus | Exit criteria |
|-------|--------|---------------|
| Y2-A | Cape Town metro density | Coverage and reliability feel “city-wide,” not patchy |
| Y2-B | Cape Town multi-vertical (selective) | Food and/or parcel live only in communities that already trust Ride |
| Y2-C | Western Cape expansion | Town/corridor launches with local supply + ops playbooks cloned from Cape Town |

**Year 2 product stance**

- Platform kernels (community, trust, payments, dispatch) must already support **multi-community** cleanly.  
- Western Cape towns are **new communities**, not a single “WC switch.”  
- Business deliveries may open for Cape Town B2B once SLAs are real.

**Year 2 success looks like**

- MitchellsCAB is known across Cape Town as a modern mobility tech company.  
- Western Cape expansion is deliberate and operable — not a logo on every town’s map.  
- Verticals reinforce the platform story without drowning the two website conversions.

---

### Year 3 — Greater South Africa (≈ 24–36 months)

**Primary theatre:** Selected South African metros and regions outside the Western Cape — only where the Cape Town / WC operating model proves portable.

| Phase | Focus | Gate |
|-------|--------|------|
| Y3-A | First metro beyond WC | Trust, unit economics, and ops playbook transfer successfully |
| Y3-B | Additional metros | Repeatable city-launch kit (supply, compliance, support, brand) |
| Y3-C | National brand posture | “South Africa’s most trusted local mobility platform” is earned, not claimed early |

**Year 3 product stance**

- National brand, **local community** operations.  
- Community commerce and fuller multi-vertical stack where density justifies it.  
- Architecture assumes multi-city, multi-community, multi-vertical from day one (see Architecture doc) — Year 3 is when that design is stress-tested at country scale.

**Year 3 success looks like**

- MitchellsCAB is a recognised South African mobility technology company.  
- Expansion is modular: new city = new communities + shared platform, not a rewrite.  
- We would still recognise our Year-1 principles at one million users.

---

### Non-negotiable expansion rules

1. **Trust before territory** — no new city/community without Ride reliability in the last one.  
2. **Supply before demand ads** — enough verified drivers before heavy rider marketing.  
3. **Ops before map paint** — support, disputes, and safety capacity scale with geography.  
4. **Community identity preserved** — national growth must not erase local belonging.  
5. **Platform stays modular** — geography never forces a second company architecture.  
6. **Honesty in public** — do not market “all of South Africa” while we only operate Mitchells Plain.

### What we will not do

- Launch five cities in a month for a press release.  
- Expand nationally before Cape Town trust is undeniable.  
- Use Western Cape or national language on the website as if coverage already exists.  
- Let vertical sprawl distract from geographic discipline.

---

### How this plan is used

| Audience | Use |
|----------|-----|
| Founders / leadership | Sequencing and capital / ops planning |
| Product & engineering | Multi-community architecture priority |
| Marketing | Claim only what is live; aspiration lives in this doc |
| Investors / partners | Credible three-year geographic thesis |

Amendments to this plan require the same change control as the rest of this Operating System.
