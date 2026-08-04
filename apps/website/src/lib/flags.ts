import { notFound } from "next/navigation";
import {
  isFeatureEnabled,
  type FeatureFlag,
  getFeatureFlagSnapshot,
  MARKETING_ROUTE_FLAGS,
} from "@mitchellscab/config";

export {
  isFeatureEnabled,
  getFeatureFlagSnapshot,
  MARKETING_ROUTE_FLAGS,
  type FeatureFlag,
} from "@mitchellscab/config";

/** Server pages: hide unreleased verticals (404). */
export function requireFeature(flag: FeatureFlag) {
  if (!isFeatureEnabled(flag)) notFound();
}
