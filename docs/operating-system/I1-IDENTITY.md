# I1 — Identity Bearer (mobile-ready)

**Package:** I1 (Directive gap gate)  
**Status:** Complete — 2026-08-02  
**Depends on:** A3 monorepo · doc 12 auth Option A  
**Scope:** Shared Identity package · Bearer + cookie same JWT · login/register token body · `/api/auth/me`  
**Out of scope:** Supabase Auth migration · refresh-token rotation API · Expo shells (A4) · OAuth

---

## 1. Definition of done

| Requirement | Result |
|-------------|--------|
| Shared Identity package | **Done** — `@mitchellscab/identity` |
| Same JWT for web cookie + mobile Bearer | **Done** — Option A (doc 12) |
| Middleware accepts Bearer on API | **Done** |
| `getSession` reads Bearer or cookie | **Done** — all `requireSession` / role guards |
| Login / register return `token` | **Done** |
| Session introspection | **Done** — `GET /api/auth/me` |
| Profile update (name / phone) | **A5** — `PATCH /api/auth/me` (JWT cookie refresh) |
| Logged-in password change | **A5** — `POST /api/auth/change-password` |
| Server-side revoke still works | **Done** — logout + DB `sessions.revokedAt` |

---

## 2. Client contract

### Website
HttpOnly cookie `mitchellscab_session` (unchanged). Forms ignore `token` in JSON.

### Mobile / API (A4+)
1. `POST /api/auth/login` or `/api/auth/register`  
2. Store `token` securely (e.g. SecureStore)  
3. Send on every protected call:

```http
Authorization: Bearer <token>
```

4. `GET /api/auth/me` — bootstrap current user  
5. `POST /api/auth/logout` — revokes session (Bearer or cookie)

Response shape (login/register):

```json
{
  "token": "<jwt>",
  "tokenType": "Bearer",
  "expiresAt": "ISO-8601",
  "user": { "sessionId", "userId", "role", "email", "phone", "fullName", "communityId" },
  "redirect": "/customer"
}
```

---

## 3. Code map

| Concern | Location |
|---------|----------|
| Sign / verify / extract Bearer | `packages/identity` |
| Cookie + DB idle / revoke | `apps/website/src/lib/auth.ts` |
| Edge gate | `apps/website/src/middleware.ts` |
| Login / register token | `apps/website/src/app/api/auth/{login,register}` |
| Me | `apps/website/src/app/api/auth/me` (`GET` + `PATCH` via A5) |
| Change password | `apps/website/src/app/api/auth/change-password` (A5) |

**Resolution order:** `Authorization: Bearer` → cookie.

JWT still checked against `sessions` row (revoked / expired / idle).

---

## 4. Explicit non-goals

- Per-device refresh token endpoints (row has `refreshHash` reserved)  
- Moving Prisma session logic into the package (stays Next-bound for now)  
- Changing demo passwords or role model  

---

## 5. Next

Optional product packages resume per Year-1 plan. Profile / password change: **A5**.
