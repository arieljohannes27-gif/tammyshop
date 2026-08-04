import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { expireSearchingTripIfNeeded } from "@/modules/trip/service";
import { riderStatusCopy } from "@/lib/trip-copy";
import { estimateEtaMinutes } from "@/modules/safejourney/service";

type Ctx = { params: Promise<{ token: string }> };

/** Public SafeJourney™ trip snapshot for trusted contacts — no login. */
export async function GET(_req: Request, ctx: Ctx) {
  try {
    const { token } = await ctx.params;
    if (!token || token.length < 8) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    let trip = await prisma.trip.findFirst({
      where: { shareToken: token },
      include: {
        driver: { include: { user: { select: { fullName: true, avatarUrl: true } } } },
        vehicle: true,
      },
    });
    if (!trip) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (trip.status === "SEARCHING") {
      await expireSearchingTripIfNeeded(trip.id);
      trip = await prisma.trip.findFirst({
        where: { shareToken: token },
        include: {
          driver: { include: { user: { select: { fullName: true, avatarUrl: true } } } },
          vehicle: true,
        },
      });
      if (!trip) return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const copy = riderStatusCopy(trip.status, trip.driver?.user.fullName);
    const etaMinutes = estimateEtaMinutes(trip);

    return NextResponse.json({
      share: {
        product: "SafeJourney",
        status: trip.status,
        title: copy.title,
        detail: copy.detail,
        pickupAddress: trip.pickupAddress,
        dropoffAddress: trip.dropoffAddress,
        pickupLat: trip.pickupLat,
        pickupLng: trip.pickupLng,
        dropoffLat: trip.dropoffLat,
        dropoffLng: trip.dropoffLng,
        driverName: trip.driver?.user.fullName || null,
        driverPhotoUrl: trip.driver?.user.avatarUrl || null,
        driverRating: trip.driver?.ratingAvg ?? null,
        vehicle: trip.vehicle
          ? {
              colour: trip.vehicle.colour,
              make: trip.vehicle.make,
              model: trip.vehicle.model,
              plateNumber: trip.vehicle.plateNumber,
              photoUrl: trip.vehicle.photoUrl,
            }
          : null,
        bookedForOther: trip.bookedForOther,
        passengerName: trip.passengerName,
        passengerIsChild: trip.passengerIsChild,
        etaMinutes,
        driverLat: trip.driver?.lastLat ?? null,
        driverLng: trip.driver?.lastLng ?? null,
        cancelReason: trip.status.startsWith("CANCELLED") ? trip.cancelReason : null,
        updatedAt: trip.updatedAt,
        disclaimer:
          "Live trip share via SafeJourney™. MitchellsCAB facilitates sharing and contact — we are not emergency services. Call 10111 if you need police.",
      },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
