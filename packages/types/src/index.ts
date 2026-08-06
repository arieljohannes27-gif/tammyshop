export type UserRole =
  | "CUSTOMER"
  | "DRIVER"
  | "DISPATCHER"
  | "SUPPORT"
  | "ADMIN"
  | "SUPER_ADMIN"
  | "RESTAURANT"
  | "MERCHANT";

export type ServiceType = "RIDE" | "FOOD" | "PARCEL" | "BUSINESS" | "COMMERCE";

export type VehicleCategory =
  | "CAR"
  | "SCOOTER"
  | "MOTORBIKE"
  | "BICYCLE"
  | "VAN"
  | "TAXI"
  | "TRUCK";

/** R1 — Ride product options (cars). */
export type RideClass = "HATCHBACK" | "SEDAN" | "SEVEN_SEATER" | "LUXURY";

export type RideClassOption = {
  id: RideClass;
  label: string;
  shortLabel: string;
  description: string;
  seats: number;
  /** Multiplier on Sedan (CAR) fare policy. */
  fareMultiplier: number;
  /** Requires FEATURE_RIDE_LUXURY when true. */
  requiresLuxuryFlag?: boolean;
};

export const RIDE_CLASS_OPTIONS: RideClassOption[] = [
  {
    id: "HATCHBACK",
    label: "Hatchback",
    shortLabel: "Hatch",
    description: "Compact & affordable · up to 4",
    seats: 4,
    fareMultiplier: 0.9,
  },
  {
    id: "SEDAN",
    label: "Sedan",
    shortLabel: "Sedan",
    description: "Everyday comfort · up to 4",
    seats: 4,
    fareMultiplier: 1,
  },
  {
    id: "SEVEN_SEATER",
    label: "7-seater",
    shortLabel: "7-seat",
    description: "Space for the whole group · up to 7",
    seats: 7,
    fareMultiplier: 1.35,
  },
  {
    id: "LUXURY",
    label: "Luxury",
    shortLabel: "Luxury",
    description: "Premium ride · coming when supply is ready",
    seats: 4,
    fareMultiplier: 1.8,
    requiresLuxuryFlag: true,
  },
];

export function rideClassOption(id: RideClass): RideClassOption {
  return RIDE_CLASS_OPTIONS.find((o) => o.id === id) || RIDE_CLASS_OPTIONS[1]!;
}

export function applyRideClassFare(baseFareCents: number, rideClass: RideClass): number {
  const mult = rideClassOption(rideClass).fareMultiplier;
  return Math.round(baseFareCents * mult);
}

export interface SessionPayload {
  sessionId: string;
  userId: string;
  role: UserRole;
  email: string | null;
  phone: string | null;
  fullName: string;
  communityId: string | null;
}

export const COMMISSION_BPS = 1000; // 10%

export const DEFAULT_FARE = {
  baseFareCents: 1500,
  perKmCents: 900,
  perMinuteCents: 50,
  minimumCents: 2500,
} as const;
