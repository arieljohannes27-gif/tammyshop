import type { ServiceType } from "@prisma/client";
import type { JourneyDefinition } from "../types";
import { rideDefinition } from "./ride";

const definitions: Record<ServiceType, JourneyDefinition | null> = {
  RIDE: rideDefinition,
  FOOD: null, // reserved — add JourneyDefinition when authorised to build Food
  PARCEL: null,
  BUSINESS: null,
  COMMERCE: null,
};

export function getJourneyDefinition(serviceType: ServiceType): JourneyDefinition {
  const def = definitions[serviceType];
  if (!def) {
    throw new Error(`SERVICE_NOT_IMPLEMENTED:${serviceType}`);
  }
  return def;
}

export function listRegisteredServiceTypes(): ServiceType[] {
  return (Object.keys(definitions) as ServiceType[]).filter((k) => definitions[k] != null);
}
