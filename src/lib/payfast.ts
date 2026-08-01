import { createHash } from "crypto";

const FIELD_ORDER = [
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

export function isPayFastConfigured() {
  return Boolean(
    process.env.PAYFAST_MERCHANT_ID &&
      process.env.PAYFAST_MERCHANT_KEY &&
      process.env.PAYFAST_PASSPHRASE,
  );
}

export function getPayFastHost() {
  const sandbox = process.env.PAYFAST_SANDBOX !== "false";
  return sandbox ? "sandbox.payfast.co.za" : "www.payfast.co.za";
}

export function generatePayFastSignature(
  data: Record<string, string>,
  passphrase?: string | null,
) {
  const parts: string[] = [];
  for (const key of FIELD_ORDER) {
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

export function verifyPayFastItnSignature(
  data: Record<string, string>,
  passphrase?: string | null,
) {
  const received = data.signature;
  if (!received) return false;
  const entries = Object.entries(data).filter(([k, v]) => k !== "signature" && v !== "");
  const paramString =
    entries.map(([k, v]) => `${k}=${pfEncode(String(v))}`).join("&") +
    (passphrase ? `&passphrase=${pfEncode(passphrase)}` : "");
  const expected = createHash("md5").update(paramString).digest("hex");
  return expected === received;
}

/** One-shot trip payment checkout (not subscription). */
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
  const amount = (params.amountCents / 100).toFixed(2);
  const nameParts = (params.name || "Customer").split(" ");
  const data: Record<string, string> = {
    merchant_id: process.env.PAYFAST_MERCHANT_ID || "",
    merchant_key: process.env.PAYFAST_MERCHANT_KEY || "",
    return_url: `${base}/customer/trips/${params.tripId}?paid=1`,
    cancel_url: `${base}/customer/trips/${params.tripId}?paid=0`,
    notify_url: `${base}/api/webhooks/payfast`,
    name_first: nameParts[0] || "Customer",
    name_last: nameParts.slice(1).join(" ") || "MitchellsCAB",
    email_address: params.email || "",
    cell_number: params.phone || "",
    m_payment_id: params.paymentId,
    amount,
    item_name: params.itemName,
    item_description: `MitchellsCAB trip ${params.tripId}`,
    custom_str1: params.tripId,
    custom_str2: params.paymentId,
  };

  const signature = generatePayFastSignature(data, process.env.PAYFAST_PASSPHRASE);
  return {
    host: getPayFastHost(),
    action: `https://${getPayFastHost()}/eng/process`,
    fields: { ...data, signature },
    simulated: !isPayFastConfigured(),
  };
}
