import { NextResponse } from "next/server";
import { getFeatureFlagSnapshot, listEnabledFeatures } from "@mitchellscab/config";

/** Public feature flag bootstrap for web + future mobile clients (F1). */
export async function GET() {
  return NextResponse.json({
    features: getFeatureFlagSnapshot(),
    enabled: listEnabledFeatures(),
  });
}
