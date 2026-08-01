import { NextResponse } from "next/server";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    if (!driver) return NextResponse.json({ error: "No driver profile" }, { status: 400 });

    const offers = await prisma.dispatchOffer.findMany({
      where: {
        driverId: driver.id,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
      include: {
        tripRequest: true,
      },
      orderBy: { offeredAt: "desc" },
    });
    return NextResponse.json({ offers, driver });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
