import type { ServiceType, TripStatus, UserRole, VehicleCategory } from "@prisma/client";
import { getJourneyDefinition, listRegisteredServiceTypes } from "./definitions";
import type { JourneyAction } from "./types";
import { phaseForStatus } from "./types";

export { phaseForStatus, getJourneyDefinition, listRegisteredServiceTypes };
export type { JourneyAction, JourneyDefinition } from "./types";

export function assertTransition(params: {
  serviceType: ServiceType;
  from: TripStatus;
  action: JourneyAction;
  role: UserRole | string;
}): TripStatus {
  const def = getJourneyDefinition(params.serviceType);
  const allowedRoles = def.actors[params.action];
  if (allowedRoles && !allowedRoles.includes(params.role as UserRole)) {
    throw new Error("FORBIDDEN");
  }
  const next = def.transitions[params.from]?.[params.action];
  if (!next) throw new Error("INVALID_TRANSITION");
  return next;
}

export function assertVehicleEligible(params: {
  serviceType: ServiceType;
  vehicleCategory: VehicleCategory;
}) {
  const def = getJourneyDefinition(params.serviceType);
  if (!def.eligibleVehicles.includes(params.vehicleCategory)) {
    throw new Error("VEHICLE_NOT_ELIGIBLE");
  }
}

/** Normalize legacy PAYFAST → CARD for domain logic. */
export function isCardPaymentMethod(method: string) {
  return method === "CARD" || method === "PAYFAST";
}

export function toStoragePaymentMethod(method: "CASH" | "CARD" | "PAYFAST") {
  if (method === "PAYFAST") return "CARD" as const;
  return method;
}
