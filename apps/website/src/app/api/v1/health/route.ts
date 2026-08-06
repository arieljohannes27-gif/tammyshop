import { NextResponse } from "next/server";
import { getCardPaymentProvider } from "@mitchellscab/payments";
import { getFeatureFlagSnapshot } from "@mitchellscab/config";
import { locationEngineStatus } from "@mitchellscab/maps";

export async function GET() {
  const payments = getCardPaymentProvider().getConfigStatus();
  return NextResponse.json({
    ok: true,
    service: "mitchellscab",
    ts: new Date().toISOString(),
    payments: {
      provider: payments.provider,
      configured: payments.configured,
      /** @deprecated use configured */
      payfastConfigured: payments.configured,
      sandbox: payments.sandbox,
      productionSafe: payments.productionSafe,
      liveReady: payments.liveReady,
      simulationAllowed: payments.simulationAllowed,
      appUrl: payments.appUrl,
      checklist: payments.checklist,
    },
    location: locationEngineStatus(),
    features: getFeatureFlagSnapshot(),
  });
}
