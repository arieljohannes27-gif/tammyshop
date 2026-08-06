/** Shared env / feature defaults — F1 feature flags. */
export const APP_NAME = "MitchellsCAB";

export function getAppUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

/**
 * Product feature flags (Directive §11 / F1).
 *
 * Kill switches (server): FEATURE_<NAME>=true|false
 * Optional public mirrors for Edge/client: NEXT_PUBLIC_FEATURE_<NAME>
 *
 * Community `ServiceOffering.isLive` further restricts catalogue items.
 */
export type FeatureFlag =
  | "RIDE"
  | "FOOD"
  | "PARCEL"
  | "BUSINESS"
  | "COMMERCE"
  | "SAFEJOURNEY"
  | "PARENT_BOOKING"
  | "DRIVER_WALLET"
  | "LOYALTY"
  | "RIDE_LUXURY";

/** Global defaults — only Ride (+ shipped wallet/SafeJourney primitives) in Year-1-A. */
export const FEATURE_DEFAULTS: Record<FeatureFlag, boolean> = {
  RIDE: true,
  FOOD: false,
  PARCEL: false,
  BUSINESS: false,
  COMMERCE: false,
  SAFEJOURNEY: true,
  PARENT_BOOKING: true,
  DRIVER_WALLET: true,
  LOYALTY: false,
  RIDE_LUXURY: false,
};

function parseBool(raw: string | undefined, defaultValue: boolean) {
  if (raw === undefined || raw === "") return defaultValue;
  const v = raw.trim().toLowerCase();
  if (["1", "true", "on", "yes"].includes(v)) return true;
  if (["0", "false", "off", "no"].includes(v)) return false;
  return defaultValue;
}

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  const def = FEATURE_DEFAULTS[flag];
  const server = process.env[`FEATURE_${flag}`];
  const pub = process.env[`NEXT_PUBLIC_FEATURE_${flag}`];
  // Server FEATURE_* wins when set; else public mirror; else default
  if (server !== undefined && server !== "") return parseBool(server, def);
  if (pub !== undefined && pub !== "") return parseBool(pub, def);
  return def;
}

export function assertFeature(flag: FeatureFlag) {
  if (!isFeatureEnabled(flag)) throw new Error(`FEATURE_DISABLED:${flag}`);
}

export function serviceTypeFlag(
  serviceType: "RIDE" | "FOOD" | "PARCEL" | "BUSINESS" | "COMMERCE",
): FeatureFlag {
  return serviceType;
}

export function listEnabledFeatures(): FeatureFlag[] {
  return (Object.keys(FEATURE_DEFAULTS) as FeatureFlag[]).filter((f) => isFeatureEnabled(f));
}

/** Snapshot for health / admin / mobile bootstrap (no secrets). */
export function getFeatureFlagSnapshot(): Record<FeatureFlag, boolean> {
  const out = {} as Record<FeatureFlag, boolean>;
  for (const key of Object.keys(FEATURE_DEFAULTS) as FeatureFlag[]) {
    out[key] = isFeatureEnabled(key);
  }
  return out;
}

/** Path → flag for gated marketing verticals. */
export const MARKETING_ROUTE_FLAGS: Record<string, FeatureFlag> = {
  "/food": "FOOD",
  "/parcel": "PARCEL",
  "/business": "BUSINESS",
};

export function flagForMarketingPath(pathname: string): FeatureFlag | null {
  const exact = MARKETING_ROUTE_FLAGS[pathname];
  if (exact) return exact;
  for (const [path, flag] of Object.entries(MARKETING_ROUTE_FLAGS)) {
    if (pathname === path || pathname.startsWith(`${path}/`)) return flag;
  }
  return null;
}
