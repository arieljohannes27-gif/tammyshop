import { prisma } from "@/lib/prisma";
import { getRouteMetrics } from "@/lib/maps";
import { DEFAULT_FARE, applyRideClassFare, type RideClass } from "@mitchellscab/types";
import type { ServiceType, VehicleCategory } from "@prisma/client";
import { resolveCommissionBps } from "@mitchellscab/journey";
import { assertPickupInCommunity, getCommunityById } from "@mitchellscab/community";
import { assertRideClassAllowed } from "@/lib/ride-classes";

export async function quoteFare(params: {
  communityId: string;
  pickup: { lat: number; lng: number; address: string };
  dropoff: { lat: number; lng: number; address: string };
  promoCode?: string;
  serviceType?: ServiceType;
  vehicleCategory?: VehicleCategory;
  rideClass?: RideClass;
}) {
  const serviceType = params.serviceType ?? "RIDE";
  const vehicleCategory = params.vehicleCategory ?? "CAR";
  const rideClass = (params.rideClass ?? "SEDAN") as RideClass;
  assertRideClassAllowed(rideClass);

  const community = await getCommunityById(params.communityId);
  if (!community) throw new Error("COMMUNITY_NOT_FOUND");
  assertPickupInCommunity(community, params.pickup);

  const policy =
    (await prisma.farePolicy.findFirst({
      where: {
        communityId: params.communityId,
        serviceType,
        vehicleCategory,
        isActive: true,
      },
    })) ||
    (await prisma.farePolicy.findFirst({
      where: { communityId: params.communityId, isActive: true },
    }));

  const base = policy?.baseFareCents ?? DEFAULT_FARE.baseFareCents;
  const perKm = policy?.perKmCents ?? DEFAULT_FARE.perKmCents;
  const perMin = policy?.perMinuteCents ?? DEFAULT_FARE.perMinuteCents;
  const minimum = policy?.minimumCents ?? DEFAULT_FARE.minimumCents;
  const commissionBps = await resolveCommissionBps({
    communityId: params.communityId,
    serviceType,
    vehicleCategory,
    fallbackBps: policy?.commissionBps ?? 1000,
  });

  const route = await getRouteMetrics(params.pickup, params.dropoff);
  const km = route.distanceMeters / 1000;
  const minutes = route.durationSeconds / 60;
  let fareCents = Math.round(base + km * perKm + minutes * perMin);
  fareCents = Math.max(fareCents, minimum);
  fareCents = applyRideClassFare(fareCents, rideClass);

  let discountCents = 0;
  if (params.promoCode?.trim()) {
    const promo = await prisma.promotion.findFirst({
      where: {
        communityId: params.communityId,
        code: { equals: params.promoCode.trim(), mode: "insensitive" },
        isActive: true,
      },
    });
    if (promo) {
      if (promo.discountPercent != null) {
        discountCents += Math.round(fareCents * (promo.discountPercent / 100));
      }
      if (promo.discountCents != null) discountCents += promo.discountCents;
      discountCents = Math.min(discountCents, fareCents);
    }
  }

  return {
    serviceType,
    vehicleCategory,
    rideClass,
    distanceMeters: route.distanceMeters,
    durationSeconds: route.durationSeconds,
    estimatedFareCents: Math.max(0, fareCents - discountCents),
    discountCents,
    commissionBps,
    currencyCode: "ZAR",
    source: route.source,
    path: route.path,
  };
}
