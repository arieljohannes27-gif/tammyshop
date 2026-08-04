import { cookies, headers } from "next/headers";
import { prisma } from "./prisma";
import type { SessionPayload, UserRole } from "@mitchellscab/types";
import {
  SESSION_COOKIE_NAME,
  SESSION_IDLE_MINUTES,
  extractAccessToken,
  sessionExpiry,
  signSessionToken,
  verifySessionToken,
} from "@mitchellscab/identity";

/** @deprecated use SESSION_COOKIE_NAME from @mitchellscab/identity */
const COOKIE_NAME = SESSION_COOKIE_NAME;

export async function setSessionCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/** Resolve session from Bearer header (mobile) or cookie (website). */
export async function getSession(): Promise<SessionPayload | null> {
  const h = await headers();
  const cookieStore = await cookies();
  const token = extractAccessToken({
    authorization: h.get("authorization"),
    cookieValue: cookieStore.get(SESSION_COOKIE_NAME)?.value,
  });
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const session = await prisma.session.findUnique({ where: { id: payload.sessionId } });
  if (!session || session.revokedAt || session.expiresAt < new Date()) return null;

  const idleLimit = new Date(Date.now() - SESSION_IDLE_MINUTES * 60 * 1000);
  if (session.lastActiveAt < idleLimit) return null;

  await prisma.session.update({
    where: { id: session.id },
    data: { lastActiveAt: new Date() },
  });

  return payload;
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function requireRole(...roles: UserRole[]): Promise<SessionPayload> {
  const session = await requireSession();
  if (!roles.includes(session.role)) throw new Error("FORBIDDEN");
  return session;
}

export async function requireAdmin(): Promise<SessionPayload> {
  return requireRole("ADMIN", "SUPER_ADMIN");
}

export async function requireOps(): Promise<SessionPayload> {
  return requireRole("DISPATCHER", "ADMIN", "SUPER_ADMIN");
}

export function authErrorResponse(e: unknown) {
  if (e instanceof Error) {
    if (e.message === "UNAUTHORIZED") return { error: "Unauthorized", status: 401 as const };
    if (e.message === "FORBIDDEN") return { error: "Forbidden", status: 403 as const };
  }
  return null;
}

export {
  COOKIE_NAME,
  SESSION_COOKIE_NAME,
  sessionExpiry,
  signSessionToken,
  verifySessionToken,
};
