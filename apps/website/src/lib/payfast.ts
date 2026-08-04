/**
 * @deprecated Import from `@mitchellscab/payments` (A3).
 */
export { getCardPaymentProvider } from "@mitchellscab/payments";

import { getCardPaymentProvider } from "@mitchellscab/payments";

export function isPayFastConfigured() {
  return getCardPaymentProvider().isConfigured();
}

export function allowPayFastSimulation() {
  return getCardPaymentProvider().allowSimulation();
}

export function getPaymentConfigStatus() {
  const s = getCardPaymentProvider().getConfigStatus();
  return {
    configured: s.configured,
    sandbox: s.sandbox,
    host: s.host,
    simulationAllowed: s.simulationAllowed,
    productionSafe: s.productionSafe,
    liveReady: s.liveReady,
    appUrl: s.appUrl,
    provider: s.provider,
    checklist: s.checklist,
  };
}

export function assertPayFastReadyForCheckout() {
  const p = getCardPaymentProvider();
  if (p.isConfigured()) return;
  if (p.allowSimulation()) return;
  throw new Error("CARD_PROVIDER_NOT_CONFIGURED");
}

export function getPayFastHost() {
  return getCardPaymentProvider().getConfigStatus().host || "sandbox.payfast.co.za";
}

export function verifyPayFastItnSignature(data: Record<string, string>) {
  return getCardPaymentProvider().verifyWebhook(data);
}

/** @deprecated Use getCardPaymentProvider().createCheckout */
export function createTripPayFastCheckout(params: {
  paymentId: string;
  tripId: string;
  amountCents: number;
  itemName: string;
  email?: string | null;
  name?: string | null;
  phone?: string | null;
}) {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const session = getCardPaymentProvider().createCheckout({
    paymentId: params.paymentId,
    journeyId: params.tripId,
    amountCents: params.amountCents,
    itemName: params.itemName,
    returnUrl: `${base}/customer/trips/${params.tripId}?paid=1`,
    cancelUrl: `${base}/customer/trips/${params.tripId}?paid=0`,
    customer: {
      email: params.email,
      name: params.name,
      phone: params.phone,
    },
  });
  return {
    host: getPayFastHost(),
    action: session.actionUrl,
    fields: session.fields,
    simulated: session.simulated,
  };
}
