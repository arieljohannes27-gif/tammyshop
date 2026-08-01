import { prisma } from "@/lib/prisma";
import type { PaymentMethod, TripStatus } from "@prisma/client";
import { haversineMeters } from "@/lib/maps";
import { settleTripPayment } from "@/modules/payment/service";

async function appendEvent(tripId: string, status: TripStatus, actorId?: string, note?: string) {
  await prisma.tripEvent.create({
    data: { tripId, status, actorId, note },
  });
}

export async function createTripRequest(params: {
  communityId: string;
  customerProfileId: string;
  paymentMethod: PaymentMethod;
  pickup: { lat: number; lng: number; address: string };
  dropoff: { lat: number; lng: number; address: string };
  distanceMeters: number;
  durationSeconds: number;
  estimatedFareCents: number;
  discountCents?: number;
  promoCode?: string;
}) {
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
  const request = await prisma.tripRequest.create({
    data: {
      communityId: params.communityId,
      customerId: params.customerProfileId,
      status: "SEARCHING",
      paymentMethod: params.paymentMethod,
      pickupAddress: params.pickup.address,
      pickupLat: params.pickup.lat,
      pickupLng: params.pickup.lng,
      dropoffAddress: params.dropoff.address,
      dropoffLat: params.dropoff.lat,
      dropoffLng: params.dropoff.lng,
      distanceMeters: params.distanceMeters,
      durationSeconds: params.durationSeconds,
      estimatedFareCents: params.estimatedFareCents,
      discountCents: params.discountCents ?? 0,
      promoCode: params.promoCode,
      expiresAt,
    },
  });

  const trip = await prisma.trip.create({
    data: {
      communityId: params.communityId,
      requestId: request.id,
      customerId: params.customerProfileId,
      status: "SEARCHING",
      paymentMethod: params.paymentMethod,
      pickupAddress: params.pickup.address,
      pickupLat: params.pickup.lat,
      pickupLng: params.pickup.lng,
      dropoffAddress: params.dropoff.address,
      dropoffLat: params.dropoff.lat,
      dropoffLng: params.dropoff.lng,
      distanceMeters: params.distanceMeters,
      durationSeconds: params.durationSeconds,
      fareCents: params.estimatedFareCents,
      discountCents: params.discountCents ?? 0,
    },
  });
  await appendEvent(trip.id, "SEARCHING");

  // Offer to nearby online approved drivers
  const drivers = await prisma.driverProfile.findMany({
    where: {
      communityId: params.communityId,
      status: "APPROVED",
      isOnline: true,
      lastLat: { not: null },
      lastLng: { not: null },
    },
    take: 20,
  });

  const nearby = drivers
    .map((d) => ({
      driver: d,
      meters: haversineMeters(
        { lat: d.lastLat!, lng: d.lastLng! },
        { lat: params.pickup.lat, lng: params.pickup.lng },
      ),
    }))
    .filter((d) => d.meters <= 8000)
    .sort((a, b) => a.meters - b.meters)
    .slice(0, 8);

  const offerExpiry = new Date(Date.now() + 30 * 1000);
  for (const n of nearby) {
    await prisma.dispatchOffer.create({
      data: {
        tripRequestId: request.id,
        driverId: n.driver.id,
        expiresAt: offerExpiry,
      },
    });
  }

  return { request, trip, offers: nearby.length };
}

export async function acceptOffer(params: {
  offerId: string;
  driverProfileId: string;
  userId: string;
}) {
  return prisma.$transaction(async (tx) => {
    const offer = await tx.dispatchOffer.findUnique({
      where: { id: params.offerId },
      include: { tripRequest: { include: { trip: true } } },
    });
    if (!offer || offer.driverId !== params.driverProfileId) throw new Error("NOT_FOUND");
    if (offer.status !== "PENDING") throw new Error("OFFER_UNAVAILABLE");
    if (offer.expiresAt < new Date()) throw new Error("OFFER_EXPIRED");

    const trip = offer.tripRequest.trip;
    if (!trip || trip.status !== "SEARCHING") throw new Error("TRIP_UNAVAILABLE");

    const vehicle = await tx.vehicle.findFirst({
      where: { driverId: params.driverProfileId, isActive: true },
    });

    await tx.dispatchOffer.update({
      where: { id: offer.id },
      data: { status: "ACCEPTED", respondedAt: new Date() },
    });
    await tx.dispatchOffer.updateMany({
      where: { tripRequestId: offer.tripRequestId, id: { not: offer.id }, status: "PENDING" },
      data: { status: "EXPIRED", respondedAt: new Date() },
    });

    const updated = await tx.trip.update({
      where: { id: trip.id },
      data: {
        status: "ACCEPTED",
        driverId: params.driverProfileId,
        vehicleId: vehicle?.id,
        acceptedAt: new Date(),
      },
    });
    await tx.tripRequest.update({
      where: { id: offer.tripRequestId },
      data: { status: "ACCEPTED" },
    });
    await tx.tripEvent.create({
      data: { tripId: trip.id, status: "ACCEPTED", actorId: params.userId },
    });
    return updated;
  });
}

const DRIVER_TRANSITIONS: Record<string, TripStatus> = {
  "en-route": "DRIVER_EN_ROUTE",
  arrived: "DRIVER_ARRIVED",
  start: "IN_PROGRESS",
  complete: "COMPLETED",
};

export async function advanceTrip(params: {
  tripId: string;
  action: keyof typeof DRIVER_TRANSITIONS;
  actorId: string;
  driverProfileId: string;
}) {
  const next = DRIVER_TRANSITIONS[params.action];
  const trip = await prisma.trip.findUnique({ where: { id: params.tripId } });
  if (!trip || trip.driverId !== params.driverProfileId) throw new Error("NOT_FOUND");

  const allowed: Record<string, TripStatus[]> = {
    DRIVER_EN_ROUTE: ["ACCEPTED"],
    DRIVER_ARRIVED: ["ACCEPTED", "DRIVER_EN_ROUTE"],
    IN_PROGRESS: ["DRIVER_ARRIVED", "DRIVER_EN_ROUTE"],
    COMPLETED: ["IN_PROGRESS"],
  };
  if (!allowed[next]?.includes(trip.status)) throw new Error("INVALID_TRANSITION");

  const data: Record<string, unknown> = { status: next };
  if (next === "DRIVER_EN_ROUTE") data.enRouteAt = new Date();
  if (next === "DRIVER_ARRIVED") data.arrivedAt = new Date();
  if (next === "IN_PROGRESS") data.startedAt = new Date();
  if (next === "COMPLETED") data.completedAt = new Date();

  const updated = await prisma.trip.update({ where: { id: trip.id }, data });
  await appendEvent(trip.id, next, params.actorId);

  if (next === "COMPLETED") {
    await settleTripPayment({ tripId: trip.id, actorId: params.actorId });
  }
  return updated;
}

export async function cancelTrip(params: {
  tripId: string;
  actorId: string;
  role: string;
  reason?: string;
}) {
  const trip = await prisma.trip.findUnique({ where: { id: params.tripId } });
  if (!trip) throw new Error("NOT_FOUND");
  if (["COMPLETED", "PAID", "RATED"].includes(trip.status) || trip.status.startsWith("CANCELLED")) {
    throw new Error("INVALID_TRANSITION");
  }

  const status: TripStatus =
    params.role === "CUSTOMER"
      ? "CANCELLED_BY_CUSTOMER"
      : params.role === "DRIVER"
        ? "CANCELLED_BY_DRIVER"
        : "CANCELLED_BY_DISPATCH";

  const updated = await prisma.trip.update({
    where: { id: trip.id },
    data: { status, cancelReason: params.reason },
  });
  await prisma.tripRequest.update({
    where: { id: trip.requestId },
    data: { status },
  });
  await appendEvent(trip.id, status, params.actorId, params.reason);
  return updated;
}

export async function updateDriverLocation(params: {
  driverProfileId: string;
  lat: number;
  lng: number;
}) {
  return prisma.driverProfile.update({
    where: { id: params.driverProfileId },
    data: { lastLat: params.lat, lastLng: params.lng, lastLocationAt: new Date() },
  });
}
