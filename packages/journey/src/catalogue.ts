import { prisma } from "@mitchellscab/database";
import type { ServiceType, VehicleCategory } from "@prisma/client";
import { isFeatureEnabled, serviceTypeFlag } from "@mitchellscab/config";
import { getJourneyDefinition, listRegisteredServiceTypes } from "./definitions";

/** Live catalogue for a community — flags + DB offerings. */
export async function getCommunityCatalogue(communityId: string) {
  const offerings = await prisma.serviceOffering.findMany({
    where: { communityId },
  });
  const byType = new Map(offerings.map((o) => [o.serviceType, o]));

  return listRegisteredServiceTypes().map((serviceType: ServiceType) => {
    const def = getJourneyDefinition(serviceType);
    const row = byType.get(serviceType);
    const flagOn = isFeatureEnabled(serviceTypeFlag(serviceType));
    const dbLive = row ? row.isLive : def.defaultLive;
    return {
      serviceType,
      label: row?.label || def.label,
      isLive: flagOn && dbLive,
      eligibleVehicles: def.eligibleVehicles,
    };
  });
}

export async function assertServiceLive(communityId: string, serviceType: ServiceType) {
  if (!isFeatureEnabled(serviceTypeFlag(serviceType))) {
    throw new Error("SERVICE_NOT_LIVE");
  }
  const offering = await prisma.serviceOffering.findUnique({
    where: { communityId_serviceType: { communityId, serviceType } },
  });
  if (offering) {
    if (!offering.isLive) throw new Error("SERVICE_NOT_LIVE");
    return;
  }
  const def = getJourneyDefinition(serviceType);
  if (!def.defaultLive) throw new Error("SERVICE_NOT_LIVE");
}

export async function assertVehiclePolicy(params: {
  communityId: string;
  serviceType: ServiceType;
  vehicleCategory: VehicleCategory;
}) {
  const def = getJourneyDefinition(params.serviceType);
  if (!def.eligibleVehicles.includes(params.vehicleCategory)) {
    throw new Error("VEHICLE_NOT_ELIGIBLE");
  }

  const policy = await prisma.serviceVehiclePolicy.findUnique({
    where: {
      communityId_serviceType_vehicleCategory: {
        communityId: params.communityId,
        serviceType: params.serviceType,
        vehicleCategory: params.vehicleCategory,
      },
    },
  });
  if (policy && !policy.isEnabled) throw new Error("VEHICLE_NOT_ELIGIBLE");
}

export async function resolveCommissionBps(params: {
  communityId: string;
  serviceType: ServiceType;
  vehicleCategory: VehicleCategory;
  fallbackBps: number;
}) {
  const policy = await prisma.serviceVehiclePolicy.findUnique({
    where: {
      communityId_serviceType_vehicleCategory: {
        communityId: params.communityId,
        serviceType: params.serviceType,
        vehicleCategory: params.vehicleCategory,
      },
    },
  });
  return policy?.commissionBps ?? params.fallbackBps;
}
