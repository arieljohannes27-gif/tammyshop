import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";
import { authErrorResponse, getSession, requireSession, setSessionCookie, signSessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME } from "@mitchellscab/identity";

/** Current principal — Cookie or Authorization: Bearer (I1). */
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ user: session });
  } catch (e) {
    const auth = authErrorResponse(e);
    if (auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

const patchSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .regex(/^[+0-9\s()-]+$/, "Enter a valid phone number")
    .optional()
    .nullable(),
});

/** Update profile fields on the logged-in user; refreshes session JWT. */
export async function PATCH(req: Request) {
  try {
    const session = await requireSession();
    const body = patchSchema.parse(await req.json());

    if (body.fullName === undefined && body.phone === undefined) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    if (body.phone) {
      const phone = body.phone.replace(/\s+/g, " ").trim();
      const clash = await prisma.user.findFirst({
        where: { phone, NOT: { id: session.userId } },
        select: { id: true },
      });
      if (clash) {
        return NextResponse.json({ error: "That phone number is already in use" }, { status: 409 });
      }
      body.phone = phone;
    }

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: {
        ...(body.fullName !== undefined ? { fullName: body.fullName } : {}),
        ...(body.phone !== undefined ? { phone: body.phone } : {}),
      },
    });

    const dbSession = await prisma.session.findUnique({ where: { id: session.sessionId } });
    if (!dbSession || dbSession.revokedAt || dbSession.expiresAt < new Date()) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = {
      sessionId: session.sessionId,
      userId: user.id,
      role: user.role,
      email: user.email,
      phone: user.phone,
      fullName: user.fullName,
      communityId: user.communityId,
    };

    const cookieStore = await cookies();
    if (cookieStore.get(SESSION_COOKIE_NAME)?.value) {
      const token = await signSessionToken(payload, dbSession.expiresAt);
      await setSessionCookie(token, dbSession.expiresAt);
    }

    return NextResponse.json({ user: payload });
  } catch (e) {
    const auth = authErrorResponse(e);
    if (auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0]?.message || "Invalid input" }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
