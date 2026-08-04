import type { PaymentPort } from "./types";
import { createPayFastAdapter } from "./adapters/payfast";

/** Active card provider — swap adapter here without touching Journey/payment domain. */
let cached: PaymentPort | null = null;

export function getCardPaymentProvider(): PaymentPort {
  if (!cached) {
    const id = (process.env.PAYMENT_CARD_PROVIDER || "payfast").toLowerCase();
    if (id === "payfast") {
      cached = createPayFastAdapter();
    } else {
      // Future: yoco, ozow, peach, stripe — fall back to PayFast until implemented
      cached = createPayFastAdapter();
    }
  }
  return cached;
}

export type {
  PaymentPort,
  PaymentConfigStatus,
  CheckoutSession,
  CreateCheckoutParams,
  DomainPaymentMethod,
  PaymentProviderId,
  ParsedWebhook,
} from "./types";
