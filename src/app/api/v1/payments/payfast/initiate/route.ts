import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { initiatePayFast } from "@/modules/payment/service";

export async function POST(req: Request) {
  try {
    const session = await requireRole("CUSTOMER");
    const body = z.object({ tripId: z.string().uuid() }).parse(await req.json());
    const user = await prisma.user.findUnique({ where: { id: session.userId } });
    const result = await initiatePayFast({
      tripId: body.tripId,
      customerEmail: user?.email,
      customerName: user?.fullName,
      customerPhone: user?.phone,
    });
    return NextResponse.json(result);
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof Error) return NextResponse.json({ error: e.message }, { status: 400 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
