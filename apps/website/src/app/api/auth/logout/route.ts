import { NextResponse } from "next/server";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const session = await getSession();
  if (session) {
    await prisma.session.update({
      where: { id: session.sessionId },
      data: { revokedAt: new Date() },
    });
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
