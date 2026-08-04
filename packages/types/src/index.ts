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
