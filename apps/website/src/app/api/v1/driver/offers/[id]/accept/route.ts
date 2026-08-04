import { NextResponse } from "next/server";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { acceptOffer } from "@/modules/trip/service";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: Request, ctx: Ctx) {
  try {
    const session = await requireRole("DRIVER");
    const { id } = await ctx.params;
    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    if (!driver || driver.status !== "APPROVED") {
      return NextResponse.json({ error: "Driver not approved" }, { status: 403 });
    }
    const trip = await acceptOffer({
      offerId: id,
      driverProfileId: driver.id,
      userId: session.userId,
    });
    return NextResponse.json({ trip });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof Error) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Accept failed" }, { status: 500 });
  }
}
