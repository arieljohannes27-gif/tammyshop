import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { sessionExpiry, setSessionCookie, signSessionToken } from "@/lib/auth";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

    const expiresAt = sessionExpiry();
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        refreshHash: await bcrypt.hash(randomBytes(32).toString("hex"), 8),
        expiresAt,
      },
    });

    const payload = {
      sessionId: session.id,
      userId: user.id,
      role: user.role,
      email: user.email,
      phone: user.phone,
      fullName: user.fullName,
      communityId: user.communityId,
    };

    const token = await signSessionToken(payload, expiresAt);
    await setSessionCookie(token, expiresAt);

    return NextResponse.json({
      /** JWT for Authorization: Bearer (mobile / API clients). Website also gets httpOnly cookie. */
      token,
      tokenType: "Bearer",
      expiresAt: expiresAt.toISOString(),
      user: payload,
      redirect:
        user.role === "DRIVER"
          ? "/driver"
          : user.role === "ADMIN" || user.role === "SUPER_ADMIN"
            ? "/admin"
            : user.role === "DISPATCHER"
              ? "/ops"
              : "/customer",
    });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
