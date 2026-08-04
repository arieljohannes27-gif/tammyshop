import { SignJWT, jwtVerify } from "jose";
import type { SessionPayload } from "@mitchellscab/types";

/** HttpOnly cookie used by the website; mobile uses Authorization Bearer instead. */
export const SESSION_COOKIE_NAME = "mitchellscab_session";

/** Idle timeout after lastActiveAt (server-side session row). */
export const SESSION_IDLE_MINUTES = 60 * 8;

export function getJwtSecretBytes(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") throw new Error("JWT_SECRET is not set");
    return new TextEncoder().encode("dev-secret");
  }
  return new TextEncoder().encode(secret);
}

export function sessionExpiry(days = 30) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export async function signSessionToken(payload: SessionPayload, expiresAt: Date) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(getJwtSecretBytes());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** Parse `Authorization: Bearer <jwt>`. */
export function parseBearerToken(authorization: string | null | undefined): string | null {
  if (!authorization) return null;
  const trimmed = authorization.trim();
  if (!trimmed.toLowerCase().startsWith("bearer ")) return null;
  const token = trimmed.slice(7).trim();
  return token || null;
}

/**
 * Prefer Bearer (mobile / API clients), fall back to session cookie (website).
 * Same JWT either way — Identity Option A (doc 12).
 */
export function extractAccessToken(input: {
  authorization?: string | null;
  cookieValue?: string | null;
}): string | null {
  return parseBearerToken(input.authorization) ?? input.cookieValue ?? null;
}

export type { SessionPayload };
