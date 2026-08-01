import { prisma } from "@/lib/prisma";
import { getRouteMetrics } from "@/lib/maps";
import { DEFAULT_FARE } from "@/types";

export async function quoteFare(params: {
  communityId: string;
  pickup: { lat: number; lng: number; address: string };
  dropoff: { lat: number; lng: number; address: string };
  promoCode?: string;
}) {
  const policy =
    (await prisma.farePolicy.findFirst({
      where: { communityId: params.communityId, isActive: true },
    })) || null;

  const base = policy?.baseFareCents ?? DEFAULT_FARE.baseFareCents;
  const perKm = policy?.perKmCents ?? DEFAULT_FARE.perKmCents;
  const perMin = policy?.perMinuteCents ?? DEFAULT_FARE.perMinuteCents;
  const minimum = policy?.minimumCents ?? DEFAULT_FARE.minimumCents;
  const commissionBps = policy?.commissionBps ?? 1000;

  const route = await getRouteMetrics(params.pickup, params.dropoff);
  const km = route.distanceMeters / 1000;
  const minutes = route.durationSeconds / 60;
  let fareCents = Math.round(base + km * perKm + minutes * perMin);
  fareCents = Math.max(fareCents, minimum);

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
    distanceMeters: route.distanceMeters,
    durationSeconds: route.durationSeconds,
    estimatedFareCents: Math.max(0, fareCents - discountCents),
    discountCents,
    commissionBps,
    currencyCode: "ZAR",
    source: route.source,
  };
}
