/** Payment provider port — A1. Domain never imports PayFast/Yoco/etc. directly. */

export type PaymentProviderId = "payfast";

/** How the customer pays — provider-agnostic. */
export type DomainPaymentMethod = "CASH" | "CARD";

export type PaymentConfigStatus = {
  provider: PaymentProviderId;
  configured: boolean;
  sandbox: boolean;
  host: string | null;
  simulationAllowed: boolean;
  /** Keys present, simulation off, public HTTPS app URL set — safe for real card checkout. */
  productionSafe: boolean;
  /** productionSafe and not sandbox — live merchant endpoint. */
  liveReady: boolean;
  appUrl: string | null;
  /** Non-secret readiness flags for ops /admin + /health. */
  checklist: {
    merchantId: boolean;
    merchantKey: boolean;
    passphrase: boolean;
    appUrlHttps: boolean;
    sandboxMode: boolean;
    simulationOff: boolean;
  };
};

export type CreateCheckoutParams = {
  paymentId: string;
  journeyId: string;
  amountCents: number;
  currencyCode?: string;
  itemName: string;
  itemDescription?: string;
  returnUrl: string;
  cancelUrl: string;
  customer?: {
    email?: string | null;
    name?: string | null;
    phone?: string | null;
  };
};

export type CheckoutSession = {
  provider: PaymentProviderId;
  actionUrl: string;
  fields: Record<string, string>;
  simulated: boolean;
};

export type ParsedWebhook = {
  paymentId: string | null;
  providerRef: string | null;
  status: "COMPLETED" | "FAILED" | "CANCELLED" | "UNKNOWN";
  amountCents: number | null;
};

export interface PaymentPort {
  readonly id: PaymentProviderId;
  isConfigured(): boolean;
  allowSimulation(): boolean;
  getConfigStatus(): PaymentConfigStatus;
  createCheckout(params: CreateCheckoutParams): CheckoutSession;
  /** Returns false if signature/auth fails. */
  verifyWebhook(raw: Record<string, string>): boolean;
  parseWebhook(raw: Record<string, string>): ParsedWebhook;
}
