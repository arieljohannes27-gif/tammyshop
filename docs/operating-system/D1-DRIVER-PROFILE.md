# D1 — Driver profile & professional Settings

**Package:** D1 (founder-directed)  
**Status:** Complete — 2026-08-05  
**Authorised:** Founder `IMPLEMENT` after review of incomplete driver Settings / Expo gap  
**Depends on:** P2 · A4 · A5 · R1 · B4  
**Scope:** Driver Settings as identity surface (photo · bio · cell · vehicle · approval status) · profile API · Expo customer book CX closer to web · Expo driver home profile strip  
**Out of scope:** App Store release · full native maps SDK · push · rewriting Documents flow

---

## 1. Definition of done

| # | Requirement | Result |
|---|-------------|--------|
| 1 | `bio` on DriverProfile | **Done** |
| 2 | `GET/PATCH/POST` `/api/v1/driver/profile` | **Done** — profile · vehicle · avatar |
| 3 | Settings: photo, bio, phone, name, vehicle, status, rating | **Done** |
| 4 | Demo seed bio + avatar | **Done** |
| 5 | Expo customer: greeting · ride class · cash/card · fare card | **Done** |
| 6 | Expo driver: approved strip · vehicle · rating | **Done** |

---

## 2. Claims

Do not invent ratings or trip counts. Show live `ratingAvg` / `status` / vehicle from DB only.
