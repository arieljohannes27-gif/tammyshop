import { NextResponse } from "next/server";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { haversineMeters } from "@/lib/maps";
import { expireStaleOffersForDriver } from "@/modules/trip/service";

function driverEarnCents(fareCents: number, commissionBps: number) {
  return fareCents - Math.round((fareCents * commissionBps) / 10000);
}

export async function GET() {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.userId },
      include: {
        vehicles: { where: { isActive: true }, take: 1 },
        user: { select: { fullName: true, avatarUrl: true, phone: true } },
      },
    });
    if (!driver) return NextResponse.json({ error: "No driver profile" }, { status: 400 });

    await expireStaleOffersForDriver(driver.id);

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

    const activeTrip = await prisma.trip.findFirst({
      where: {
        driverId: driver.id,
        status: {
          in: ["ACCEPTED", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED", "IN_PROGRESS", "COMPLETED"],
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    const enriched = offers.map((o) => {
      const fare = o.tripRequest.estimatedFareCents;
      const commissionBps = 1000;
      const youEarn = driverEarnCents(fare, commissionBps);
      const platform = fare - youEarn;
      let pickupMeters: number | null = null;
      if (driver.lastLat != null && driver.lastLng != null) {
        pickupMeters = Math.round(
          haversineMeters(
            { lat: driver.lastLat, lng: driver.lastLng },
            { lat: o.tripRequest.pickupLat, lng: o.tripRequest.pickupLng },
          ),
        );
      }
      return {
        ...o,
        fareCents: fare,
        youEarnCents: youEarn,
        platformCents: platform,
        pickupMeters,
        secondsLeft: Math.max(0, Math.round((o.expiresAt.getTime() - Date.now()) / 1000)),
      };
    });

    return NextResponse.json({
      offers: enriched,
      driver,
      activeTrip,
      hasVehicle: (driver.vehicles?.length || 0) > 0,
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
