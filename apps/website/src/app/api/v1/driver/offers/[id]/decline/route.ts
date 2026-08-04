import { NextResponse } from "next/server";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { declineOffer } from "@/modules/trip/service";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: Request, ctx: Ctx) {
  try {
    const session = await requireRole("DRIVER");
    const { id } = await ctx.params;
    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    if (!driver || driver.status !== "APPROVED") {
      return NextResponse.json({ error: "Driver not approved" }, { status: 403 });
    }
    const offer = await declineOffer({
      offerId: id,
      driverProfileId: driver.id,
    });
    return NextResponse.json({ offer });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof Error) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Decline failed" }, { status: 500 });
  }
}
