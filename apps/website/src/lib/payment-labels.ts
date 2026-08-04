/** Customer-facing payment labels — never expose provider brand names (A1). */

export function paymentMethodLabel(method: string | null | undefined): string {
  if (!method) return "—";
  if (method === "CASH") return "Cash";
  if (method === "PAYFAST" || method === "CARD") return "Card";
  return method;
}
