import type { JourneyPhase, ServiceType, TripStatus, UserRole, VehicleCategory } from "@prisma/client";

export type JourneyAction =
  | "search"
  | "accept"
  | "en-route"
  | "arrived"
  | "start"
  | "complete"
  | "settle"
  | "rate"
  | "cancel-customer"
  | "cancel-driver"
  | "cancel-dispatch"
  | "timeout";

export type JourneyDefinition = {
  serviceType: ServiceType;
  label: string;
  /** Public product live flag is also gated by ServiceOffering.isLive */
  defaultLive: boolean;
  eligibleVehicles: VehicleCategory[];
  /** Who may perform which action */
  actors: Partial<Record<JourneyAction, UserRole[]>>;
  /** Service-state transitions (Ride uses TripStatus) */
  transitions: Partial<Record<TripStatus, Partial<Record<JourneyAction, TripStatus>>>>;
};

export function phaseForStatus(status: TripStatus): JourneyPhase {
  if (status === "REQUESTED" || status === "SEARCHING") return "MATCHING";
  if (
    status === "ACCEPTED" ||
    status === "DRIVER_EN_ROUTE" ||
    status === "DRIVER_ARRIVED" ||
    status === "IN_PROGRESS"
  ) {
    return "ACTIVE";
  }
  if (status === "COMPLETED" || status === "FAILED_PAYMENT") return "SETTLING";
  if (status === "PAID" || status === "RATED") return "CLOSED";
  if (String(status).startsWith("CANCELLED")) return "CANCELLED";
  return "DRAFT";
}
