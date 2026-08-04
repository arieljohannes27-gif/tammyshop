# P5 — Admin & Ops Minimum

**Package:** P5 (Year-1 Build Plan)  
**Status:** Complete — 2026-08-02  
**Depends on:** P1–P4  
**Scope:** Approvals · trip visibility · support triage · daily usable queues

---

## 1. Definition of done (rechecked)

| Requirement | Result |
|-------------|--------|
| Approve / reject with document review | **Hardened** — pending filter, doc file links, reject reason, checklist gate |
| See trips + intervene | **Hardened** — live + awaiting payment; dispatch cancel |
| Handle support tickets | **Hardened** — staff triage (reply / status), customer thread view |
| Daily operable | **Hardened** — overview queues + withdrawals + PayFast health |

---

## 2. Shipped

### Overview (`/admin`)
- Queue cards: pending drivers, open tickets, active trips, awaiting payment, withdrawals  
- Network stats + PayFast production-safe flag  

### Drivers (`/admin/drivers`)
- Pending / All filters  
- Expand documents + open uploaded files  
- Custom reject reason  
- Approve still blocked without required docs + vehicle  

### Live trips (`/admin/trips` + `/ops`)
- Live trips with cancel (ops/admin)  
- Awaiting payment section (COMPLETED / FAILED_PAYMENT)  
- Online drivers list  

### Support (`/admin/support`)
- Open queue triage  
- Message thread, reply, In progress / Resolve / Close  

### Withdrawals (`/admin/withdrawals`)
- Approve / Reject (releases wallet) / Mark paid  

### Customer Help
- Ticket threads expandable; clearer Help UX  

---

## 3. Files (primary)

- `src/app/(admin)/admin/page.tsx`  
- `src/app/(admin)/admin/drivers/page.tsx`  
- `src/app/(admin)/admin/trips/page.tsx`  
- `src/app/(admin)/admin/support/page.tsx`  
- `src/app/(admin)/admin/withdrawals/page.tsx`  
- `src/app/api/v1/admin/reports/route.ts`  
- `src/app/api/v1/admin/trips/live/route.ts`  
- `src/app/api/v1/admin/withdrawals/route.ts`  
- `src/app/api/v1/support/tickets/[id]/route.ts`  
- `src/app/(ops)/ops/page.tsx`  
- `src/app/(customer)/customer/support/page.tsx`

---

## 4. Deferred

| Item | Later |
|------|--------|
| Community fare config UI without redeploy | X1 / policy package |
| Full live map GIS | Growth |
| SMS push for tickets | Growth |

---

## 5. Hand-off

**Year-1 product integrity slice G1→P5 is complete.**  

Next authorised options: brand packages **B1–B3**, or expansion **X1** (multi-community), or a founder demo of Mitchells Plain ride loop.

---

*End of P5*
