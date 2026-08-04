# A5 — Ops Finance & Driver Account

**Package:** A5 (founder-directed · post A4)  
**Status:** Complete — 2026-08-03  
**Authorised:** Founder confirmed `START A5` on 2026-08-03  
**Depends on:** P2 earnings truth · P5 admin queues · I1 session · B4 shell · B1 tokens  
**Scope:** Admin financial visibility (series + charts) · Driver daily earnings chart · Driver Settings (profile + password)  
**Out of scope:** Full ledger / accounting export · Rider settings · Super-admin user management · Email change · Forgot/reset password production · GIS finance map · SMS password reset

---

## 1. Why this package exists

| Principle | Answer |
|-----------|--------|
| Why? | Drivers stay when earnings are **visible by day**; ops need money flow beyond all-time cards; account control is trust hygiene |
| Who? | Approved drivers · Admin / Super Admin |
| Simpler? | One Financials room for ops; one Settings room for drivers — no new verticals |
| Trust? | PAID/RATED-only earnings; password change requires current password |
| 1M users? | Series APIs stay server-side aggregates; charts are presentation only |

Aligns with Product Principles (earnings fairness) and UX §3.7 (“make money calm”).

---

## 2. Architecture alignment

| Doc | Change under A5 |
|-----|-----------------|
| [07 IA](./07-INFORMATION-ARCHITECTURE.md) | Driver gains **Settings**; Admin gains **Financials** |
| [I1 Identity](./I1-IDENTITY.md) | Extends with `PATCH /api/auth/me` + `POST /api/auth/change-password` |
| [P2](./P2-DRIVER-LOOP.md) | Earnings remain PAID/RATED-only; A5 adds **daily series** presentation |
| [P5](./P5-ADMIN-OPS.md) | Overview totals stay; A5 adds **time-series** room |
| [B4](./B4-IN-APP-SHELL.md) | Glossary: Settings · Financials |
| [06](./06-SOFTWARE-ARCHITECTURE.md) | No new domain kernel — Payments & wallet + Identity only |

**API versioning:** `/api/v1/...` for money; `/api/auth/...` for identity (I1 Option A).

---

## 3. Definition of done

| # | Requirement | Result |
|---|-------------|--------|
| 1 | Admin Financials room with 7/14/30 day window | **Done** — `/admin/financials` |
| 2 | Daily series: GMV · driver take-home · platform 10% | **Done** — `GET /api/v1/admin/reports?days=` |
| 3 | Top drivers by take-home (window) | **Done** — bar chart |
| 4 | Overview links to Financials | **Done** |
| 5 | Driver daily “you kept” chart (7/14/30) | **Done** — Earnings + `dailySeries` |
| 6 | Driver Settings in shell nav | **Done** — `/driver/settings` |
| 7 | Update full name + phone; email read-only | **Done** — `PATCH /api/auth/me` (JWT refresh) |
| 8 | Change password (current + new ≥8) | **Done** — `POST /api/auth/change-password` |
| 9 | Charts use brand tokens (ink / mustard / map-blue accent only) | **Done** — `MoneyChart` + recharts |
| 10 | Earnings truth unchanged (PAID/RATED only; 90/10) | **Done** |

---

## 4. Product IA (authorised nav)

### Driver (post-A5)

| Area | Purpose |
|------|---------|
| Drive | Online state + offers |
| Documents | Verification path |
| Earnings | Wallet · withdrawals · **daily chart** |
| Settings | Profile · password |
| Help | Support |

### Admin (post-A5)

| Area | Purpose |
|------|---------|
| Overview | Queues + network health |
| Financials | Money flow series + top drivers |
| Communities | Launch / LIVE (X1–X3) |
| Drivers | Approval & integrity |
| Live trips | Exceptions |
| Support | Queue |
| Withdrawals | Payout ops |
| Promos | Policies |

> IA anti-pattern note: admin nav is at the 8-item edge. Future package may fold Communities + Promos under **Policies** — **not** in A5.

---

## 5. API contract

### Admin reports (extended)

`GET /api/v1/admin/reports?days=14` (admin)

```json
{
  "report": { "gmvCents": 0, "commissionCents": 0, "cashCents": 0, "cardCents": 0, "…" },
  "window": { "days": 14, "gmvCents": 0, "commissionCents": 0, "driverEarningsCents": 0, "tripCount": 0 },
  "series": [{ "date": "yyyy-MM-dd", "label": "d MMM", "gmvCents": 0, "commissionCents": 0, "driverEarningsCents": 0, "tripCount": 0, "cashCents": 0, "cardCents": 0 }],
  "topDrivers": [{ "name": "Thabo", "earningsCents": 0 }],
  "queues": { "…" },
  "payments": { "…" }
}
```

### Driver earnings (extended)

`GET /api/v1/driver/earnings?days=14` (driver)

Adds `dailySeries[]`: `{ date, label, youKeptCents, platformCents, fareCents, tripCount }`  
Period cards (`day` / `week` / `month`) unchanged semantics.

### Identity (A5)

| Method | Path | Body | Notes |
|--------|------|------|-------|
| `PATCH` | `/api/auth/me` | `{ fullName?, phone? }` | Refreshes cookie JWT when present |
| `POST` | `/api/auth/change-password` | `{ currentPassword, newPassword }` | bcrypt; does not revoke other sessions |

---

## 6. Code map

| Concern | Path |
|---------|------|
| Series helpers | `apps/website/src/lib/finance-series.ts` |
| Charts | `apps/website/src/components/cab/MoneyChart.tsx` |
| Admin Financials UI | `apps/website/src/app/(admin)/admin/financials/page.tsx` |
| Admin reports API | `apps/website/src/app/api/v1/admin/reports/route.ts` |
| Driver earnings UI | `apps/website/src/app/(driver)/driver/earnings/page.tsx` |
| Driver earnings API | `apps/website/src/app/api/v1/driver/earnings/route.ts` |
| Driver Settings UI | `apps/website/src/app/(driver)/driver/settings/page.tsx` |
| Profile PATCH | `apps/website/src/app/api/auth/me/route.ts` |
| Password change | `apps/website/src/app/api/auth/change-password/route.ts` |
| Nav | `(admin\|driver)/layout.tsx` |
| Mobile client helpers | `packages/api-client` — `earnings(days)`, `updateProfile`, `changePassword` |

---

## 7. Explicit non-goals (deferred)

| Item | Later |
|------|--------|
| Rider / admin Settings rooms | Product package when needed |
| Email change + verify | Identity package |
| Production forgot/reset password | Identity package (reset still 501) |
| CSV / XLSX finance export | Growth |
| Per-community financials filter | X-depth |
| Expo Settings + chart screens | A4 follow-on |
| Collapse admin nav to ≤7 | Shell polish package |

---

## 8. Hand-off

**A5 complete.** Next founder-directed: PayFast live (`PAYFAST_SANDBOX=false`), Y1-A depth, Athlone graduate, or new authorised package.

---

*End of A5*
