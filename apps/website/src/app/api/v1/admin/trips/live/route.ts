import { NextResponse } from "next/server";
import { authErrorResponse, requireOps } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireOps();
    const trips = await prisma.trip.findMany({
      where: {
        status: {
          in: [
            "SEARCHING",
            "ACCEPTED",
            "DRIVER_EN_ROUTE",
            "DRIVER_ARRIVED",
            "IN_PROGRESS",
            "COMPLETED",
            "FAILED_PAYMENT",
          ],
        },
      },
      include: {
        customer: { include: { user: true } },
        driver: { include: { user: true } },
        vehicle: true,
        payments: { orderBy: { createdAt: "desc" }, take: 2 },
      },
      orderBy: { updatedAt: "desc" },
      take: 100,
    });

    const drivers = await prisma.driverProfile.findMany({
      where: { isOnline: true, status: "APPROVED" },
      include: { user: true, vehicles: { where: { isActive: true }, take: 1 } },
    });

    return NextResponse.json({ trips, drivers });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
