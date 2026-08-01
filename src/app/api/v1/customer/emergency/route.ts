import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: Request) {
  try {
    const session = await requireRole("CUSTOMER");
    const body = z
      .object({ emergencyName: z.string().min(1), emergencyPhone: z.string().min(7) })
      .parse(await req.json());
    const profile = await prisma.customerProfile.update({
      where: { userId: session.userId },
      data: body,
    });
    return NextResponse.json({ profile });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
