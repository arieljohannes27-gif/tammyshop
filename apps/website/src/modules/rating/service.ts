import { prisma } from "@/lib/prisma";
import { phaseForStatus } from "@mitchellscab/journey";

export async function rateTrip(params: {
  tripId: string;
  fromUserId: string;
  role: string;
  stars: number;
  comment?: string;
}) {
  const trip = await prisma.trip.findUnique({
    where: { id: params.tripId },
    include: { customer: true, driver: true },
  });
  if (!trip || !trip.driverId) throw new Error("NOT_FOUND");
  if (!["PAID", "RATED"].includes(trip.status)) throw new Error("NOT_READY");

  const existing = await prisma.rating.findUnique({
    where: { tripId_fromUserId: { tripId: params.tripId, fromUserId: params.fromUserId } },
  });
  if (existing) return { rating: existing, alreadyRated: true };

  let toUserId: string | null = null;
  if (params.role === "CUSTOMER" && trip.customer.userId === params.fromUserId) {
    toUserId = trip.driver!.userId;
  } else if (params.role === "DRIVER" && trip.driver?.userId === params.fromUserId) {
    toUserId = trip.customer.userId;
  } else {
    throw new Error("FORBIDDEN");
  }

  const rating = await prisma.rating.create({
    data: {
      tripId: params.tripId,
      fromUserId: params.fromUserId,
      toUserId,
      stars: params.stars,
      comment: params.comment,
    },
  });

  if (params.role === "CUSTOMER" && trip.driverId) {
    const agg = await prisma.rating.aggregate({
      where: { toUserId },
      _avg: { stars: true },
      _count: true,
    });
    await prisma.driverProfile.update({
      where: { id: trip.driverId },
      data: {
        ratingAvg: agg._avg.stars || 5,
        ratingCount: agg._count,
      },
    });
  }

  const phase = phaseForStatus("RATED");
  await prisma.trip.update({
    where: { id: params.tripId },
    data: { status: "RATED", phase },
  });
  return { rating, alreadyRated: false };
}
