import { createHash } from "crypto";
import type {
  CheckoutSession,
  CreateCheckoutParams,
  ParsedWebhook,
  PaymentConfigStatus,
  PaymentPort,
} from "../types";

const CHECKOUT_FIELD_ORDER = [
  "merchant_id",
  "merchant_key",
  "return_url",
  "cancel_url",
  "notify_url",
  "name_first",
  "name_last",
  "email_address",
  "cell_number",
  "m_payment_id",
  "amount",
  "item_name",
  "item_description",
  "custom_str1",
  "custom_str2",
] as const;

function pfEncode(value: string) {
  return encodeURIComponent(value.trim()).replace(/%20/g, "+");
}

function isConfigured() {
  return Boolean(
    process.env.PAYFAST_MERCHANT_ID?.trim() &&
      process.env.PAYFAST_MERCHANT_KEY?.trim() &&
      process.env.PAYFAST_PASSPHRASE?.trim(),
  );
}

function allowSimulation() {
  if (process.env.NODE_ENV === "production") return false;
  if (isConfigured()) return false;
  return process.env.PAYFAST_ALLOW_SIMULATE !== "false";
}

function getHost() {
  const sandbox = process.env.PAYFAST_SANDBOX !== "false";
  return sandbox ? "sandbox.payfast.co.za" : "www.payfast.co.za";
}

function getAppUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || "").trim() || null;
}

function appUrlIsHttps(url: string | null) {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

function generateSignature(data: Record<string, string>, passphrase?: string | null) {
  const parts: string[] = [];
  for (const key of CHECKOUT_FIELD_ORDER) {
    const val = data[key];
    if (val !== undefined && val !== "") {
      parts.push(`${key}=${pfEncode(val)}`);
    }
  }
  let paramString = parts.join("&");
  if (passphrase) {
    paramString += `&passphrase=${pfEncode(passphrase)}`;
  }
  return createHash("md5").update(paramString).digest("hex");
}

export function createPayFastAdapter(): PaymentPort {
  return {
    id: "payfast",

    isConfigured,

    allowSimulation,

    getConfigStatus(): PaymentConfigStatus {
      const configured = isConfigured();
      const sandbox = process.env.PAYFAST_SANDBOX !== "false";
      const appUrl = getAppUrl();
      const simulationAllowed = allowSimulation();
      const checklist = {
        merchantId: Boolean(process.env.PAYFAST_MERCHANT_ID?.trim()),
        merchantKey: Boolean(process.env.PAYFAST_MERCHANT_KEY?.trim()),
        passphrase: Boolean(process.env.PAYFAST_PASSPHRASE?.trim()),
        appUrlHttps: appUrlIsHttps(appUrl),
        sandboxMode: sandbox,
        simulationOff: !simulationAllowed,
      };
      /** Real card path safe: keys + HTTPS notify base + no simulation. */
      const productionSafe = configured && checklist.appUrlHttps && checklist.simulationOff;
      return {
        provider: "payfast",
        configured,
        sandbox,
        host: configured || simulationAllowed ? getHost() : null,
        simulationAllowed,
        productionSafe,
        liveReady: productionSafe && !sandbox,
        appUrl,
        checklist,
      };
    },

    createCheckout(params: CreateCheckoutParams): CheckoutSession {
      if (!isConfigured() && !allowSimulation()) {
        throw new Error("CARD_PROVIDER_NOT_CONFIGURED");
      }

      if (allowSimulation()) {
        return {
          provider: "payfast",
          actionUrl: "",
          fields: {},
          simulated: true,
        };
      }

      const base = getAppUrl();
      if (!base || (process.env.NODE_ENV === "production" && !appUrlIsHttps(base))) {
        throw new Error("APP_URL_REQUIRED");
      }
      const origin = base || "http://localhost:3000";
      const amount = (params.amountCents / 100).toFixed(2);
      const nameParts = (params.customer?.name || "Customer").split(" ");
      const data: Record<string, string> = {
        merchant_id: process.env.PAYFAST_MERCHANT_ID || "",
        merchant_key: process.env.PAYFAST_MERCHANT_KEY || "",
        return_url: params.returnUrl,
        cancel_url: params.cancelUrl,
        notify_url: `${origin}/api/webhooks/payfast`,
        name_first: nameParts[0] || "Customer",
        name_last: nameParts.slice(1).join(" ") || "MitchellsCAB",
        email_address: params.customer?.email || "",
        cell_number: params.customer?.phone || "",
        m_payment_id: params.paymentId,
        amount,
        item_name: params.itemName,
        item_description: params.itemDescription || `MitchellsCAB ${params.journeyId}`,
        custom_str1: params.journeyId,
        custom_str2: params.paymentId,
      };

      const signature = generateSignature(data, process.env.PAYFAST_PASSPHRASE);
      return {
        provider: "payfast",
        actionUrl: `https://${getHost()}/eng/process`,
        fields: { ...data, signature },
        simulated: false,
      };
    },

    verifyWebhook(raw: Record<string, string>): boolean {
      if (!isConfigured()) return false;
      const received = raw.signature;
      if (!received) return false;
      const entries = Object.entries(raw)
        .filter(([k, v]) => k !== "signature" && v !== "")
        .sort(([a], [b]) => a.localeCompare(b));
      let paramString = entries.map(([k, v]) => `${k}=${pfEncode(String(v))}`).join("&");
      const passphrase = process.env.PAYFAST_PASSPHRASE;
      if (passphrase) {
        paramString += `&passphrase=${pfEncode(passphrase)}`;
      }
      const expected = createHash("md5").update(paramString).digest("hex");
      return expected.toLowerCase() === received.toLowerCase();
    },

    parseWebhook(raw: Record<string, string>): ParsedWebhook {
      const paymentStatus = (raw.payment_status || "").toUpperCase();
      let status: ParsedWebhook["status"] = "UNKNOWN";
      if (paymentStatus === "COMPLETE") status = "COMPLETED";
      else if (paymentStatus === "FAILED") status = "FAILED";
      else if (paymentStatus === "CANCELLED") status = "CANCELLED";

      const amountCents = raw.amount_gross
        ? Math.round(Number(raw.amount_gross) * 100)
        : null;

      return {
        paymentId: raw.m_payment_id || raw.custom_str2 || null,
        providerRef: raw.pf_payment_id || null,
        status,
        amountCents: Number.isFinite(amountCents) ? amountCents : null,
      };
    },
  };
}
