import type { JourneyDefinition } from "../types";

/** Ride JourneyDefinition — only live public service in Year-1-A. */
export const rideDefinition: JourneyDefinition = {
  serviceType: "RIDE",
  label: "Ride",
  defaultLive: true,
  eligibleVehicles: ["CAR"],
  actors: {
    search: ["CUSTOMER"],
    accept: ["DRIVER"],
    "en-route": ["DRIVER"],
    arrived: ["DRIVER"],
    start: ["DRIVER"],
    complete: ["DRIVER"],
    settle: ["CUSTOMER", "DRIVER"],
    rate: ["CUSTOMER", "DRIVER"],
    "cancel-customer": ["CUSTOMER"],
    "cancel-driver": ["DRIVER"],
    "cancel-dispatch": ["DISPATCHER", "ADMIN", "SUPER_ADMIN", "SUPPORT"],
    timeout: ["ADMIN", "SUPER_ADMIN"],
  },
  transitions: {
    SEARCHING: {
      accept: "ACCEPTED",
      "cancel-customer": "CANCELLED_BY_CUSTOMER",
      "cancel-dispatch": "CANCELLED_BY_DISPATCH",
      timeout: "CANCELLED_TIMEOUT",
    },
    ACCEPTED: {
      "en-route": "DRIVER_EN_ROUTE",
      arrived: "DRIVER_ARRIVED",
      "cancel-customer": "CANCELLED_BY_CUSTOMER",
      "cancel-driver": "CANCELLED_BY_DRIVER",
      "cancel-dispatch": "CANCELLED_BY_DISPATCH",
    },
    DRIVER_EN_ROUTE: {
      arrived: "DRIVER_ARRIVED",
      "cancel-customer": "CANCELLED_BY_CUSTOMER",
      "cancel-driver": "CANCELLED_BY_DRIVER",
      "cancel-dispatch": "CANCELLED_BY_DISPATCH",
    },
    DRIVER_ARRIVED: {
      start: "IN_PROGRESS",
      "cancel-customer": "CANCELLED_BY_CUSTOMER",
      "cancel-driver": "CANCELLED_BY_DRIVER",
      "cancel-dispatch": "CANCELLED_BY_DISPATCH",
    },
    IN_PROGRESS: {
      complete: "COMPLETED",
      "cancel-dispatch": "CANCELLED_BY_DISPATCH",
    },
    COMPLETED: {
      settle: "PAID",
    },
    FAILED_PAYMENT: {
      settle: "PAID",
    },
    PAID: {
      rate: "RATED",
    },
  },
};
