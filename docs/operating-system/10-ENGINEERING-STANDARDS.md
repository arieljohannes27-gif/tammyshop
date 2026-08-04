# 10 — Engineering Standards

**Product:** MitchellsCAB  
**Version:** 1.0  
**Status:** Source of truth — founder-approved 2026-08-02

---

## 1. Mission for engineering

Build software that creates **confidence at scale**.

Correctness for money and job state beats clever abstractions.  
Simplicity beats premature distribution.  
Documentation and principles beat heroics.

---

## 2. Source of truth order

1. Company / Brand / Product / UX docs  
2. Architecture + these standards  
3. Authorised tickets  
4. Prototype code (reference only)

Engineers do not “improve” brand or product philosophy in PRs without doc amendments.

---

## 3. Coding principles

| Standard | Meaning |
|----------|---------|
| Modular monolith | Clear `modules/*` boundaries |
| Thin routes | HTTP in route handlers; logic in domain modules |
| Server authority | Fares, commission, permissions never trusted from client |
| Explicit state machines | Job/trip transitions enumerated and tested |
| Idempotency | Payments and accepts safe under retry |
| Typed contracts | Zod (or equivalent) at boundaries |
| Least privilege | Role checks on every sensitive path |
| Boring reliability | Prefer clear code over novel patterns |

---

## 4. What not to do

- Drive UI redesigns without Design System authorisation  
- Add features because demos look empty  
- Put secrets in client env without `NEXT_PUBLIC_` discipline  
- Bypass commission calculation  
- Grow a second “shadow architecture” beside the kernels  

---

## 5. Quality bar

Before merge:

- [ ] Problem & user named  
- [ ] Principle check passed  
- [ ] Types / validation at edges  
- [ ] Failure modes considered  
- [ ] No new accidental coupling across verticals  
- [ ] Logging for money/job transitions  

Automated tests should prioritise:

- Pricing  
- Dispatch accept races  
- Payment settlement  
- Authz  

---

## 6. Environments

- Local, preview, production clearly separated  
- Production DB changes deliberate and reviewed  
- Prototype experiments never silently redefine production policy  

---

## 7. Observability

- Structured logs for job + payment events  
- Error tracking in production (e.g. Sentry) when live traffic exists  
- Prefer actionable alerts over dashboard vanity  

---

## 8. Definition of done

A change is done when:

1. It matches authorised intent  
2. It upholds trust/money correctness  
3. It is operable by support/admin  
4. It does not increase user confusion  

---

## 9. Freeze notice (current)

**Stop implementing visual redesigns and speculative features.**  
Document → align → authorise → then build.
