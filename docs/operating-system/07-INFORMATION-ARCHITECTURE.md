# 07 — Information Architecture

**Product:** MitchellsCAB  
**Version:** 1.2  
**Status:** Source of truth — founder-approved 2026-08-02 · G2 vertical stance applied 2026-08-02 · A5 product IA 2026-08-03

---

## 1. Purpose

Define how people find meaning and complete the only two marketing conversions that matter — and how product surfaces stay navigable as verticals grow.

---

## 2. Marketing site IA

### Primary navigation (keep short)

- Home  
- About  
- Drive  
- Safety  

Persistent actions: **Log in** · **Book a Ride**

### Marketing sitemap

| Page | Job (one question) | Primary action |
|------|--------------------|----------------|
| Home | Can I trust this company enough to act? | Book a Ride / Become a Driver |
| About | Why does this company exist? | Leadership / Impact / Book |
| Leadership | Who owns and stewards this? | Contact / Impact |
| Impact | What is our social responsibility? | Kids safety / Drive |
| Drive | Can I earn fairly here? | Become a Driver |
| Safety | Will I be looked after? | Book / SafeJourney for kids |
| Safety · Kids | Why SafeJourney matters for school runs | Book / Safety tools |
| Coverage | Where are you actually live? | Book / Drive |
| Parcel / Food | What’s coming — without distraction? | **Book a Ride / Become a Driver only** |
| Legal | Privacy / Terms interim | Contact |

**Rule:** Coming-soon pages inform; they do not compete with Ride/Drive as equal “products” until live.  
**G2 (2026-08-02):** Primary nav stays Home / About / Drive / Safety.  
**B8 (2026-08-03):** Footer carries company depth (Leadership, Impact, Coverage, Legal, Parcel story). Kids story lives at `/safety/kids`. Primary nav unchanged.

### Home section intent (target)

Ordered for trust → understanding → action:

1. Hero (promise + Book/Drive)  
2. Trust proofs  
3. How it works  
4. **Ride today** + restrained “What’s next” (not a service gallery)  
5. Driver fairness  
6. Safety  
7. Community (no fabricated testimonials)  
8. FAQ  
9. Final CTA  

If a section doesn’t increase trust or conversion clarity — cut it.

---

## 3. Product IA (logged-in)

### Rider

| Area | Purpose |
|------|---------|
| Book | One job: create a ride |
| Rides | History + active trip entry |
| Places | Favourites + emergency contact |
| Help | Support tickets |

### Driver / courier

| Area | Purpose |
|------|---------|
| Drive | Online state + offers |
| Trip | Active job control |
| Documents | Verification path |
| Earnings | Wallet + withdrawals + daily chart (A5) |
| Settings | Profile + password (A5) |
| Help | Support |

### Admin / Ops

| Area | Purpose |
|------|---------|
| Overview | Queues + health of network |
| Financials | GMV / commission / driver take-home series (A5) |
| Drivers | Approval & integrity |
| Live jobs | Exceptions |
| Support | Queue |
| Withdrawals | Payout ops (P5) |
| Policies | Fares, promos, community |

---

## 4. Cross-vertical navigation (future)

When Food/Parcel launch:

- Keep **one account**
- Switch **mode** (Ride / Food / Parcel) explicitly — don’t blend into chaos
- Driver app may become **role + vehicle + service** aware
- Marketing nav gains live verticals only when bookable

---

## 5. URL & naming conventions

- Human words: `/drivers`, `/safety`, `/customer`, `/driver`
- APIs versioned: `/api/v1/...`
- Prefer `ride` language in UI; reserve `trip`/`job` for system domains where needed

---

## 6. Content hierarchy

1. Brand / product name  
2. One headline  
3. One supporting sentence  
4. Primary action  
5. Evidence  

Never invert this with decoration.

---

## 7. IA anti-patterns

- Nav bars with 8+ peer items  
- Multiple yellow CTAs fighting  
- Mixing ops tools into marketing  
- Exposing system enums to humans  
- “Resources / Blog / Company / Platform / Solutions” bloat before PMF
