# A1 — Domain Ports + Thin API

**Package:** A1 (Platform Architecture Upgrade)  
**Status:** Complete — 2026-08-02  
**Depends on:** A0 (doc 12)  
**Scope:** PaymentPort · MapsPort · NotifyPort · strip provider brands from UI · thin sample routes  
**Out of scope:** Journey schema (A2) · monorepo extract (A3) · Expo shells (A4)

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| PaymentPort + adapter | **Done** — `src/ports/payments` · PayFast adapter · `PAYMENT_CARD_PROVIDER` switch point |
| MapsPort + adapter | **Done** — `src/ports/maps` · Google adapter · `navigationUrl` |
| NotifyPort | **Done** — IN_APP (Postgres) + EMAIL stub · `notify` / `notifyUser` |
| Frontend unaware of gateway | **Done** — UI says Cash/Card; `/api/v1/payments/card/initiate` |
| No hardcoded Google Maps in screens | **Done** — driver nav via MapsPort |
| Thin API sample | **Done** — ratings → `modules/rating`; card initiate thin; webhook via port |

---

## 2. Layout

```text
src/ports/
  payments/     types · getCardPaymentProvider · adapters/payfast
  maps/         types · getMaps · adapters/google
  notifications/ notify · adapters/in-app · stub-email
```

Legacy shims (deprecated): `src/lib/payfast.ts`, `src/lib/maps.ts`, `src/lib/places.ts`.

---

## 3. Rules locked

1. Domain / Journey code imports **ports**, not vendor SDKs.  
2. UI never says PayFast / Google as product chrome (ops may show `provider` id).  
3. Webhook URLs may stay provider-specific (`/api/webhooks/payfast`) — adapters own them.  
4. DB enum `PAYFAST` remains until **A2** (maps to domain “CARD”).  
5. Swap card provider later by adding an adapter + env — not rewriting payment settlement.

---

## 4. API notes

| Endpoint | Role |
|----------|------|
| `POST /api/v1/payments/card/initiate` | Canonical card checkout |
| `POST /api/v1/payments/payfast/initiate` | Deprecated alias → card initiate |
| `POST /api/webhooks/payfast` | PayFast ITN → PaymentPort verify/parse → settle |
| `GET /api/v1/health` | `payments.provider` + `configured` + `productionSafe` |

---

## 5. Explicit non-goals (this package)

- Yoco / Stripe / Apple Pay adapters (stubs only)  
- SMS / WhatsApp / Push adapters beyond channel slots  
- Renaming `Trip` → `Journey` (A2)  
- pnpm monorepo (A3)

---

*End of A1*
