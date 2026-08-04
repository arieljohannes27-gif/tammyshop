# 00 — Prototype Review

**Against:** Company OS, Brand Bible, Design System, Product & UX Principles  
**Date:** 2026-08-02  
**Scope:** Experimental marketing site + app shells in the current repo  
**Rule:** Identify inconsistencies. Recommend. **Do not implement UI in this phase.**

---

## 1. Verdict

The current codebase is a **useful experimental prototype**.  
It is **not** yet a coherent expression of a premium South African mobility technology company.

It oscillates between:

- Calm tech-company intent, and  
- Startup-landing-page accumulation (many sections, many messages, unfinished vertical theatre)

Until documentation is approved and UI work is re-authorised, treat the live/local site as **learning debris**, not brand truth.

---

## 2. Where the prototype aligns

| Area | What works |
|------|------------|
| Category instinct | “Not a taxi company” appears in copy |
| Conversion pair | Book a Ride + Become a Driver appear often |
| Colour roles (partial) | Mustard for actions; white/silver canvas; blue mostly map-adjacent |
| Fairness story | 90% / 10% is present and concrete |
| Platform foresight | Service/vehicle matrices exist in code/docs intent |
| Product skeleton | Ride loop, verification, cash/PayFast, roles exist as experiments |

These are seeds — not a finished operating brand.

---

## 3. Inconsistencies with philosophy

### 3.1 Mission drift: website as feature gallery

**Philosophy:** One question per page. Trust over marketing. Two conversions only.  
**Prototype:** Home stacks Trust, How it works, Services, Driver benefits, Safety, Stories, Download, FAQ, Final CTA — plus coming-soon verticals.

**Problem:** Too many peer messages. Feels like a template proving completeness, not a company reducing uncertainty.

**Recommendation:** When UI resumes, cut home to the minimum trust arc that still converts. Every section must earn its place against the gate questions.

---

### 3.2 Typography still sends mixed signals

**Philosophy:** Geometric tech sans — technology, movement, confidence. Avoid editorial/luxury cues.  
**Prototype history:** Manrope → Space Grotesk → Sora experiments; screenshots still read “soft” or occasionally “editorial” depending on weight/tracking.

**Problem:** Type was iterated inside implementation loops without a locked Brand Bible. That process itself violated the new operating model.

**Recommendation:** Lock **Sora + Inter** (or Brand Bible alternate) in documentation first. Only then re-apply once. Stop font thrash.

---

### 3.3 “Real iPhone” and logo work happened mid-chaos

**Philosophy:** Design system and brand assets precede polish.  
**Prototype:** Phone mockup and logo hooks were implemented while principles were still unstable.

**Problem:** Craft detail without governance creates attachment to the wrong source of truth (pixels over principles).

**Recommendation:** Freeze mockup/logo implementation. Accept logo when provided into Brand Bible + asset rules. Revisit device craft only after Design System sign-off.

---

### 3.4 Coming-soon verticals risk fake product breadth

**Philosophy:** Don’t market what we can’t operate. Long-term platform ≠ premature surface area.  
**Prototype:** Food, Parcel, Business pages and home service cards.

**Problem:** Can read as “startup claiming a platform” before Ride trust is undeniable.

**Recommendation:** Keep verticals in **architecture and roadmap docs**. On marketing, either omit until live or present as a single restrained “What’s next” with zero fake CTAs.

---

### 3.5 App shells vs marketing quality gap

**Philosophy:** One company, consistent confidence.  
**Prototype:** Marketing received disproportionate visual energy; rider/driver flows remain uneven, sometimes prototype-plain, sometimes partially redesigned.

**Problem:** Split personality — expensive foyer, unfinished rooms.

**Recommendation:** When work resumes, prioritise **ride loop confidence** (book → track → pay) over more marketing sections.

---

### 3.6 Language sometimes system-like

**Philosophy:** Human status; no training required.  
**Prototype:** Some flows still expose rough edges (enums in places historically, mixed labels like History/Rides/Support/Help).

**Problem:** Breaks “design confidence.”

**Recommendation:** Glossary lock (Ride, Driver, Fare, Help) in UX Principles; audit copy only after freeze.

---

### 3.7 Safety claims must match operations

**Philosophy / Legal:** Don’t claim beyond operational truth.  
**Prototype:** Strong safety language (verification, tracking, emergency, sharing).

**Problem:** If any capability is partial in product, marketing overclaims.

**Recommendation:** Safety page inventory vs shipped behaviour before any public push. Align claims downward or product upward — never the gap.

---

### 3.8 Process failure (the important one)

**Philosophy:** Documents first. Code second.  
**What happened:** Design language prompts → immediate UI implementation → further redesigns → more features.

**Problem:** The prototype became the accidental source of truth.

**Recommendation:** This documentation set replaces that process. No further UI until authorisation.

---

## 4. Priority recommendations (before any new UI code)

### P0 — Governance

1. Approve docs 01–10 (or amend explicitly).  
2. Declare prototype non-canonical in eng/product rituals.  
3. Ban unsolicited redesign PRs.

### P1 — Truth & claims

4. Inventory Safety/marketing claims vs shipped capability.  
5. Decide public stance on Food/Parcel/Business (hidden vs restrained roadmap).

### P2 — Brand lock

6. Lock type + colour + CTA rules from Brand Bible / Design System.  
7. Receive official logo; add to Brand Bible usage section.  
8. One conversion diagram for Home (trust → Book/Drive).

### P3 — Product focus

9. Define MVP ride experience against Product + UX principles only.  
10. Defer marketing spectacle until ride loop feels inevitable.

---

## 5. What “good” looks like later

When someone visits MitchellsCAB they should feel — without reading a manifesto:

- This is a **modern technology company**
- This is **trustworthy**
- This is **growing**
- This **belongs to our community**
- This **understands technology**

And then they should do one of two things:

**Book a Ride** or **Become a Driver.**

Everything else is scaffolding for that confidence.

---

## 6. Immediate engineering stance

**Stop implementing visual redesigns.**  
**Stop speculative features.**  
Use the prototype for demos/learning only.  
Next authorised work: doc amendments, claim audits, then a deliberate build plan rooted in these documents.
