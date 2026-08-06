import { prisma } from "@/lib/prisma";
import type { PaymentMethod, RideClass, ServiceType, TripStatus, VehicleCategory } from "@prisma/client";
import { haversineMeters } from "@/lib/maps";
import { settleTripPayment } from "@/modules/payment/service";
import { notifySafeJourneyEvent } from "@/modules/safejourney/service";
import {
  assertServiceLive,
  assertTransition,
  assertVehiclePolicy,
  phaseForStatus,
  toStoragePaymentMethod,
} from "@mitchellscab/journey";
import { assertRideClassAllowed } from "@/lib/ride-classes";

async function appendEvent(tripId: string, status: TripStatus, actorId?: string, note?: string) {
  await prisma.tripEvent.create({
    data: { tripId, status, actorId, note },
  });
}

export async function createTripRequest(params: {
  communityId: string;
  customerProfileId: string;
  paymentMethod: PaymentMethod | "CASH" | "CARD" | "PAYFAST";
  pickup: { lat: number; lng: number; address: string };
  dropoff: { lat: number; lng: number; address: string };
  distanceMeters: number;
  durationSeconds: number;
  estimatedFareCents: number;
  discountCents?: number;
  promoCode?: string;
  serviceType?: ServiceType;
  vehicleCategory?: VehicleCategory;
  rideClass?: RideClass;
  bookedForOther?: boolean;
  passengerName?: string | null;
  passengerIsChild?: boolean;
}) {
  const serviceType = params.serviceType ?? "RIDE";
  const vehicleCategory = params.vehicleCategory ?? "CAR";
  const rideClass = params.rideClass ?? "SEDAN";
  assertRideClassAllowed(rideClass);
  await assertServiceLive(params.communityId, serviceType);
  await assertVehiclePolicy({
    communityId: params.communityId,
    serviceType,
    vehicleCategory,
  });

  const paymentMethod = toStoragePaymentMethod(
    params.paymentMethod === "PAYFAST" ? "PAYFAST" : (params.paymentMethod as "CASH" | "CARD"),
  );
  const phase = phaseForStatus("SEARCHING");
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  const request = await prisma.tripRequest.create({
    data: {
      communityId: params.communityId,
      customerId: params.customerProfileId,
      serviceType,
      vehicleCategory,
      rideClass,
      phase,
      status: "SEARCHING",
      paymentMethod,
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
      serviceType,
      vehicleCategory,
      rideClass,
      phase,
      status: "SEARCHING",
      paymentMethod,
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
      bookedForOther: Boolean(params.bookedForOther),
      passengerName: params.bookedForOther ? params.passengerName || null : null,
      passengerIsChild: Boolean(params.bookedForOther && params.passengerIsChild),
    },
  });
  await appendEvent(trip.id, "SEARCHING");

  const offers = await createOffersForSearchingTrip(trip.id);

  return { request, trip, offers };
}

/** Find nearby online drivers and create 30s offers (skips drivers who already declined). */
export async function createOffersForSearchingTrip(tripId: string): Promise<number> {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: { request: true },
  });
  if (!trip || trip.status !== "SEARCHING" || !trip.request) return 0;
  if (trip.request.expiresAt && trip.request.expiresAt < new Date()) return 0;

  await prisma.dispatchOffer.updateMany({
    where: {
      tripRequestId: trip.requestId,
      status: "PENDING",
      expiresAt: { lt: new Date() },
    },
    data: { status: "EXPIRED", respondedAt: new Date() },
  });

  const pending = await prisma.dispatchOffer.count({
    where: { tripRequestId: trip.requestId, status: "PENDING" },
  });
  if (pending > 0) return pending;

  const declined = await prisma.dispatchOffer.findMany({
    where: { tripRequestId: trip.requestId, status: "DECLINED" },
    select: { driverId: true },
  });
  const declinedIds = declined.map((d) => d.driverId);

  const drivers = await prisma.driverProfile.findMany({
    where: {
      communityId: trip.communityId,
      status: "APPROVED",
      isOnline: true,
      lastLat: { not: null },
      lastLng: { not: null },
      ...(declinedIds.length ? { id: { notIn: declinedIds } } : {}),
      vehicles: { some: { isActive: true, category: trip.vehicleCategory, rideClass: trip.rideClass } },
    },
    take: 20,
  });

  const nearby = drivers
    .map((d) => ({
      driver: d,
      meters: haversineMeters(
        { lat: d.lastLat!, lng: d.lastLng! },
        { lat: trip.pickupLat, lng: trip.pickupLng },
      ),
    }))
    .filter((d) => d.meters <= 8000)
    .sort((a, b) => a.meters - b.meters)
    .slice(0, 8);

  const offerExpiry = new Date(Date.now() + 30 * 1000);
  for (const n of nearby) {
    await prisma.dispatchOffer.create({
      data: {
        tripRequestId: trip.requestId,
        driverId: n.driver.id,
        expiresAt: offerExpiry,
      },
    });
  }

  return nearby.length;
}

/** Expire stale pending offers; if none left, wave again while SEARCHING. */
export async function refreshSearchingOffers(tripId: string): Promise<number> {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip || trip.status !== "SEARCHING") return 0;

  await prisma.dispatchOffer.updateMany({
    where: {
      tripRequestId: trip.requestId,
      status: "PENDING",
      expiresAt: { lt: new Date() },
    },
    data: { status: "EXPIRED", respondedAt: new Date() },
  });

  const pending = await prisma.dispatchOffer.count({
    where: { tripRequestId: trip.requestId, status: "PENDING" },
  });
  if (pending > 0) return pending;
  return createOffersForSearchingTrip(tripId);
}

/** When a driver goes online, offer them open SEARCHING trips in their community. */
export async function claimOpenTripsForDriver(driverProfileId: string): Promise<number> {
  const driver = await prisma.driverProfile.findUnique({ where: { id: driverProfileId } });
  if (!driver || !driver.isOnline || driver.lastLat == null || driver.lastLng == null) return 0;

  const open = await prisma.trip.findMany({
    where: {
      communityId: driver.communityId,
      status: "SEARCHING",
    },
    take: 10,
    orderBy: { createdAt: "asc" },
  });

  let created = 0;
  for (const trip of open) {
    const vehicleOk = await prisma.vehicle.findFirst({
      where: {
        driverId: driver.id,
        isActive: true,
        category: trip.vehicleCategory,
        rideClass: trip.rideClass,
      },
    });
    if (!vehicleOk) continue;

    const declined = await prisma.dispatchOffer.findFirst({
      where: {
        tripRequestId: trip.requestId,
        driverId: driver.id,
        status: "DECLINED",
      },
    });
    if (declined) continue;

    const pending = await prisma.dispatchOffer.findFirst({
      where: {
        tripRequestId: trip.requestId,
        driverId: driver.id,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
    });
    if (pending) continue;

    const meters = haversineMeters(
      { lat: driver.lastLat, lng: driver.lastLng },
      { lat: trip.pickupLat, lng: trip.pickupLng },
    );
    if (meters > 8000) continue;

    await prisma.dispatchOffer.create({
      data: {
        tripRequestId: trip.requestId,
        driverId: driver.id,
        expiresAt: new Date(Date.now() + 30 * 1000),
      },
    });
    created += 1;
  }
  return created;
}

export async function acceptOffer(params: {
  offerId: string;
  driverProfileId: string;
  userId: string;
}) {
  const updated = await prisma.$transaction(async (tx) => {
    const offer = await tx.dispatchOffer.findUnique({
      where: { id: params.offerId },
      include: { tripRequest: { include: { trip: true } } },
    });
    if (!offer || offer.driverId !== params.driverProfileId) throw new Error("NOT_FOUND");
    if (offer.status !== "PENDING") throw new Error("OFFER_UNAVAILABLE");
    if (offer.expiresAt < new Date()) {
      await tx.dispatchOffer.update({
        where: { id: offer.id },
        data: { status: "EXPIRED", respondedAt: new Date() },
      });
      throw new Error("OFFER_EXPIRED");
    }

    const busy = await tx.trip.findFirst({
      where: {
        driverId: params.driverProfileId,
        status: {
          in: ["ACCEPTED", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED", "IN_PROGRESS", "COMPLETED"],
        },
      },
    });
    if (busy) throw new Error("ALREADY_ON_TRIP");

    const trip = offer.tripRequest.trip;
    if (!trip || trip.status !== "SEARCHING") throw new Error("TRIP_UNAVAILABLE");

    const vehicle = await tx.vehicle.findFirst({
      where: {
        driverId: params.driverProfileId,
        isActive: true,
        category: trip.vehicleCategory,
        rideClass: trip.rideClass,
      },
    });
    if (!vehicle) throw new Error("NO_VEHICLE");

    await tx.dispatchOffer.update({
      where: { id: offer.id },
      data: { status: "ACCEPTED", respondedAt: new Date() },
    });
    await tx.dispatchOffer.updateMany({
      where: { tripRequestId: offer.tripRequestId, id: { not: offer.id }, status: "PENDING" },
      data: { status: "EXPIRED", respondedAt: new Date() },
    });

    const phase = phaseForStatus("ACCEPTED");
    const updated = await tx.trip.update({
      where: { id: trip.id },
      data: {
        status: "ACCEPTED",
        phase,
        driverId: params.driverProfileId,
        vehicleId: vehicle.id,
        vehicleCategory: vehicle.category,
        acceptedAt: new Date(),
      },
    });
    await tx.tripRequest.update({
      where: { id: offer.tripRequestId },
      data: { status: "ACCEPTED", phase },
    });
    await tx.tripEvent.create({
      data: { tripId: trip.id, status: "ACCEPTED", actorId: params.userId },
    });
    return updated;
  });
  void notifySafeJourneyEvent(updated.id, "assigned").catch((err) =>
    console.error("safejourney notify assigned", err),
  );
  return updated;
}

const BUSY_TRIP_STATUSES: TripStatus[] = [
  "ACCEPTED",
  "DRIVER_EN_ROUTE",
  "DRIVER_ARRIVED",
  "IN_PROGRESS",
];

const REASSIGNABLE_STATUSES: TripStatus[] = [
  "ACCEPTED",
  "DRIVER_EN_ROUTE",
  "DRIVER_ARRIVED",
];

/** Dispatch: manually assign a driver to a SEARCHING trip. */
export async function opsAssignDriver(params: {
  tripId: string;
  driverProfileId: string;
  actorId: string;
}) {
  const updated = await prisma.$transaction(async (tx) => {
    const trip = await tx.trip.findUnique({ where: { id: params.tripId } });
    if (!trip) throw new Error("NOT_FOUND");
    if (trip.status !== "SEARCHING") throw new Error("TRIP_UNAVAILABLE");

    const driver = await tx.driverProfile.findUnique({
      where: { id: params.driverProfileId },
    });
    if (!driver || driver.status !== "APPROVED") throw new Error("DRIVER_UNAVAILABLE");
    if (driver.communityId !== trip.communityId) throw new Error("DRIVER_WRONG_COMMUNITY");

    const busy = await tx.trip.findFirst({
      where: {
        driverId: params.driverProfileId,
        status: { in: BUSY_TRIP_STATUSES },
      },
    });
    if (busy) throw new Error("ALREADY_ON_TRIP");

    const vehicle = await tx.vehicle.findFirst({
      where: {
        driverId: params.driverProfileId,
        isActive: true,
        category: trip.vehicleCategory,
        rideClass: trip.rideClass,
      },
    });
    if (!vehicle) throw new Error("NO_VEHICLE");

    await tx.dispatchOffer.updateMany({
      where: { tripRequestId: trip.requestId, status: "PENDING" },
      data: { status: "EXPIRED", respondedAt: new Date() },
    });

    const phase = phaseForStatus("ACCEPTED");
    const next = await tx.trip.update({
      where: { id: trip.id },
      data: {
        status: "ACCEPTED",
        phase,
        driverId: params.driverProfileId,
        vehicleId: vehicle.id,
        vehicleCategory: vehicle.category,
        acceptedAt: new Date(),
      },
    });
    await tx.tripRequest.update({
      where: { id: trip.requestId },
      data: { status: "ACCEPTED", phase },
    });
    await tx.tripEvent.create({
      data: {
        tripId: trip.id,
        status: "ACCEPTED",
        actorId: params.actorId,
        note: "Assigned by dispatch",
      },
    });
    return next;
  });

  void notifySafeJourneyEvent(updated.id, "assigned").catch((err) =>
    console.error("safejourney notify assigned", err),
  );
  return updated;
}

/** Dispatch: swap driver on an assigned trip before the ride starts. */
export async function opsReassignDriver(params: {
  tripId: string;
  driverProfileId: string;
  actorId: string;
}) {
  const updated = await prisma.$transaction(async (tx) => {
    const trip = await tx.trip.findUnique({ where: { id: params.tripId } });
    if (!trip) throw new Error("NOT_FOUND");
    if (!REASSIGNABLE_STATUSES.includes(trip.status)) throw new Error("TRIP_UNAVAILABLE");
    if (trip.driverId === params.driverProfileId) throw new Error("SAME_DRIVER");

    const driver = await tx.driverProfile.findUnique({
      where: { id: params.driverProfileId },
    });
    if (!driver || driver.status !== "APPROVED") throw new Error("DRIVER_UNAVAILABLE");
    if (driver.communityId !== trip.communityId) throw new Error("DRIVER_WRONG_COMMUNITY");

    const busy = await tx.trip.findFirst({
      where: {
        driverId: params.driverProfileId,
        status: { in: BUSY_TRIP_STATUSES },
        id: { not: trip.id },
      },
    });
    if (busy) throw new Error("ALREADY_ON_TRIP");

    const vehicle = await tx.vehicle.findFirst({
      where: {
        driverId: params.driverProfileId,
        isActive: true,
        category: trip.vehicleCategory,
        rideClass: trip.rideClass,
      },
    });
    if (!vehicle) throw new Error("NO_VEHICLE");

    await tx.dispatchOffer.updateMany({
      where: { tripRequestId: trip.requestId, status: "PENDING" },
      data: { status: "EXPIRED", respondedAt: new Date() },
    });

    const next = await tx.trip.update({
      where: { id: trip.id },
      data: {
        driverId: params.driverProfileId,
        vehicleId: vehicle.id,
        vehicleCategory: vehicle.category,
        reassignCount: { increment: 1 },
      },
    });
    await tx.tripEvent.create({
      data: {
        tripId: trip.id,
        status: trip.status,
        actorId: params.actorId,
        note: "Reassigned by dispatch",
      },
    });
    return next;
  });

  void notifySafeJourneyEvent(updated.id, "assigned").catch((err) =>
    console.error("safejourney notify reassigned", err),
  );
  return updated;
}

export async function declineOffer(params: {
  offerId: string;
  driverProfileId: string;
}) {
  const offer = await prisma.dispatchOffer.findUnique({
    where: { id: params.offerId },
    include: { tripRequest: { include: { trip: true } } },
  });
  if (!offer || offer.driverId !== params.driverProfileId) throw new Error("NOT_FOUND");
  if (offer.status !== "PENDING") throw new Error("OFFER_UNAVAILABLE");

  let updated;
  if (offer.expiresAt < new Date()) {
    updated = await prisma.dispatchOffer.update({
      where: { id: offer.id },
      data: { status: "EXPIRED", respondedAt: new Date() },
    });
  } else {
    updated = await prisma.dispatchOffer.update({
      where: { id: offer.id },
      data: { status: "DECLINED", respondedAt: new Date() },
    });
  }

  const tripId = offer.tripRequest.trip?.id;
  if (tripId) {
    void refreshSearchingOffers(tripId).catch((err) =>
      console.error("refreshSearchingOffers after decline", err),
    );
  }
  return updated;
}

export async function expireStaleOffersForDriver(driverProfileId: string) {
  await prisma.dispatchOffer.updateMany({
    where: {
      driverId: driverProfileId,
      status: "PENDING",
      expiresAt: { lt: new Date() },
    },
    data: { status: "EXPIRED", respondedAt: new Date() },
  });
}

const DRIVER_ACTIONS = {
  "en-route": "en-route",
  arrived: "arrived",
  start: "start",
  complete: "complete",
} as const;

export async function advanceTrip(params: {
  tripId: string;
  action: keyof typeof DRIVER_ACTIONS;
  actorId: string;
  driverProfileId: string;
  role?: string;
}) {
  const trip = await prisma.trip.findUnique({ where: { id: params.tripId } });
  if (!trip || trip.driverId !== params.driverProfileId) throw new Error("NOT_FOUND");

  const next = assertTransition({
    serviceType: trip.serviceType,
    from: trip.status,
    action: DRIVER_ACTIONS[params.action],
    role: params.role || "DRIVER",
  });

  const phase = phaseForStatus(next);
  const data: Record<string, unknown> = { status: next, phase };
  if (next === "DRIVER_EN_ROUTE") data.enRouteAt = new Date();
  if (next === "DRIVER_ARRIVED") data.arrivedAt = new Date();
  if (next === "IN_PROGRESS") data.startedAt = new Date();
  if (next === "COMPLETED") data.completedAt = new Date();

  const updated = await prisma.trip.update({ where: { id: trip.id }, data });
  await prisma.tripRequest.update({
    where: { id: trip.requestId },
    data: { status: next, phase },
  });
  await appendEvent(trip.id, next, params.actorId);

  if (next === "DRIVER_ARRIVED") {
    void notifySafeJourneyEvent(trip.id, "arrived").catch((err) =>
      console.error("safejourney notify arrived", err),
    );
  }
  if (next === "COMPLETED") {
    void notifySafeJourneyEvent(trip.id, "completed").catch((err) =>
      console.error("safejourney notify completed", err),
    );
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
  const trip = await prisma.trip.findUnique({
    where: { id: params.tripId },
    include: { customer: true, driver: true },
  });
  if (!trip) throw new Error("NOT_FOUND");
  if (["COMPLETED", "PAID", "RATED"].includes(trip.status) || trip.status.startsWith("CANCELLED")) {
    throw new Error("INVALID_TRANSITION");
  }

  const reason = params.reason?.trim();
  if (!reason) throw new Error("REASON_REQUIRED");

  if (params.role === "CUSTOMER") {
    if (trip.customer.userId !== params.actorId) throw new Error("FORBIDDEN");
  } else if (params.role === "DRIVER") {
    if (!trip.driver || trip.driver.userId !== params.actorId) throw new Error("FORBIDDEN");
  }

  const action =
    params.role === "CUSTOMER"
      ? ("cancel-customer" as const)
      : params.role === "DRIVER"
        ? ("cancel-driver" as const)
        : ("cancel-dispatch" as const);

  const status = assertTransition({
    serviceType: trip.serviceType,
    from: trip.status,
    action,
    role: params.role,
  });
  const phase = phaseForStatus(status);

  const updated = await prisma.trip.update({
    where: { id: trip.id },
    data: { status, phase, cancelReason: reason },
  });
  await prisma.tripRequest.update({
    where: { id: trip.requestId },
    data: { status, phase },
  });
  await appendEvent(trip.id, status, params.actorId, reason);
  return updated;
}

/** Expire SEARCHING trips whose request window has passed. */
export async function expireSearchingTripIfNeeded(tripId: string) {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: { request: true },
  });
  if (!trip || trip.status !== "SEARCHING") return trip;
  if (!trip.request.expiresAt || trip.request.expiresAt > new Date()) return trip;

  const status = assertTransition({
    serviceType: trip.serviceType,
    from: "SEARCHING",
    action: "timeout",
    role: "ADMIN",
  });
  const phase = phaseForStatus(status);

  const updated = await prisma.trip.update({
    where: { id: trip.id },
    data: { status, phase, cancelReason: "No driver found in time" },
  });
  await prisma.tripRequest.update({
    where: { id: trip.requestId },
    data: { status, phase },
  });
  await appendEvent(trip.id, status, undefined, "Search window expired");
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
