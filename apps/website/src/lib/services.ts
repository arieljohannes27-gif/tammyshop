/**
 * Marketing / IA catalogue (G2 + F1).
 * Runtime truth: feature flags + ServiceOffering.isLive (via communities API).
 */

import { isFeatureEnabled, type FeatureFlag } from "@mitchellscab/config";

const ALL_SERVICES = [
  {
    id: "RIDE" as const,
    flag: "RIDE" as FeatureFlag,
    name: "Ride",
    slug: "ride",
    description: "Safe community rides with verified local drivers.",
    href: "/register?role=CUSTOMER",
  },
  {
    id: "FOOD" as const,
    flag: "FOOD" as FeatureFlag,
    name: "Food Delivery",
    slug: "food",
    description: "Local kitchens delivered by scooter and car riders.",
    href: "/food",
  },
  {
    id: "PARCEL" as const,
    flag: "PARCEL" as FeatureFlag,
    name: "Parcel Delivery",
    slug: "parcel",
    description: "Same-day packages across Mitchells Plain.",
    href: "/parcel",
  },
  {
    id: "COMMERCE" as const,
    flag: "COMMERCE" as FeatureFlag,
    name: "Local Commerce",
    slug: "marketplace",
    description: "Future neighbourhood marketplace for local shops.",
    href: "/business",
  },
] as const;

/** @deprecated Prefer getVisibleServiceCategories() — unfiltered list for docs only. */
export const SERVICE_CATEGORIES = ALL_SERVICES.map((s) => ({
  ...s,
  status: (s.id === "RIDE" ? "live" : s.id === "COMMERCE" ? "planned" : "coming_soon") as
    | "live"
    | "coming_soon"
    | "planned",
}));

export function getVisibleServiceCategories() {
  return ALL_SERVICES.filter((s) => isFeatureEnabled(s.flag)).map((s) => ({
    id: s.id,
    name: s.name,
    slug: s.slug,
    description: s.description,
    href: s.href,
    status: (isFeatureEnabled(s.flag) && s.id === "RIDE" ? "live" : "coming_soon") as
      | "live"
      | "coming_soon",
  }));
}

export const VEHICLE_TYPES = [
  {
    id: "CAR" as const,
    name: "Car",
    status: "live" as const,
    services: ["RIDE", "FOOD", "PARCEL"] as const,
    driverPath: "car",
  },
  {
    id: "SCOOTER" as const,
    name: "Scooter",
    status: "coming_soon" as const,
    services: ["FOOD", "PARCEL"] as const,
    driverPath: "scooter",
  },
  {
    id: "MOTORBIKE" as const,
    name: "Motorbike",
    status: "coming_soon" as const,
    services: ["FOOD", "PARCEL"] as const,
    driverPath: "motorbike",
  },
  {
    id: "BICYCLE" as const,
    name: "Bicycle",
    status: "planned" as const,
    services: ["FOOD", "PARCEL"] as const,
    driverPath: "bicycle",
  },
  {
    id: "VAN" as const,
    name: "Van",
    status: "planned" as const,
    services: ["PARCEL"] as const,
    driverPath: "van",
  },
] as const;

/** Vehicles whose related services are flag-enabled (or CAR for Ride). */
export function getVisibleVehicleTypes() {
  return VEHICLE_TYPES.filter((v) => {
    if (v.status === "live") return true;
    return v.services.some((s) => isFeatureEnabled(s as FeatureFlag));
  });
}

export type ServiceCategoryId = (typeof ALL_SERVICES)[number]["id"];
export type VehicleTypeId = (typeof VEHICLE_TYPES)[number]["id"];
