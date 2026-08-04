import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { confirmCashPayment } from "@/modules/payment/service";

export async function POST(req: Request) {
  try {
    const session = await requireRole("DRIVER", "CUSTOMER", "ADMIN", "SUPER_ADMIN");
    const body = z.object({ tripId: z.string().uuid() }).parse(await req.json());

    if (session.role === "CUSTOMER" || session.role === "DRIVER") {
      const result = await confirmCashPayment(body.tripId, session.userId);
      return NextResponse.json(result);
    }

    const result = await confirmCashPayment(body.tripId);
    return NextResponse.json(result);
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof Error && e.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (e instanceof Error) return NextResponse.json({ error: e.message }, { status: 400 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
