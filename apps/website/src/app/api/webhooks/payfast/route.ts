import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCardPaymentProvider } from "@mitchellscab/payments";
import { finalizePaidTrip, markCardPaymentFailed } from "@/modules/payment/service";
import { isCardPaymentMethod } from "@mitchellscab/journey";

/**
 * Card provider webhook (PayFast ITN adapter).
 * Route path is provider-specific; domain settlement goes through Payment Service.
 */
export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const data: Record<string, string> = {};
    form.forEach((v, k) => {
      data[k] = String(v);
    });

    const provider = getCardPaymentProvider();
    const config = provider.getConfigStatus();

    if (process.env.NODE_ENV === "production" && !config.configured) {
      console.error("[card webhook] rejected — provider not configured in production");
      return new NextResponse("Card payments not configured", { status: 503 });
    }

    if (provider.isConfigured()) {
      if (!provider.verifyWebhook(data)) {
        console.error("[card webhook] invalid signature");
        return new NextResponse("Invalid signature", { status: 400 });
      }
    } else {
      console.warn("[card webhook] ignored — provider not configured (dev)");
      return new NextResponse("OK", { status: 200 });
    }

    const parsed = provider.parseWebhook(data);
    if (!parsed.paymentId) return new NextResponse("Missing payment id", { status: 400 });

    const payment = await prisma.payment.findUnique({
      where: { id: parsed.paymentId },
      include: { trip: true },
    });
    if (!payment?.trip?.driverId) {
      return new NextResponse("OK", { status: 200 });
    }

    if (payment.trip.paymentMethod !== "CASH" && !isCardPaymentMethod(payment.trip.paymentMethod)) {
      return new NextResponse("OK", { status: 200 });
    }

    if (payment.trip.paymentMethod === "CASH") {
      return new NextResponse("OK", { status: 200 });
    }

    if (parsed.amountCents != null && parsed.amountCents !== payment.amountCents) {
      console.error("[card webhook] amount mismatch", {
        paymentId: parsed.paymentId,
        expected: payment.amountCents,
        got: parsed.amountCents,
      });
      return new NextResponse("Amount mismatch", { status: 400 });
    }

    if (parsed.status === "COMPLETED") {
      await finalizePaidTrip({
        tripId: payment.tripId,
        driverId: payment.trip.driverId,
        fareCents: payment.amountCents,
        commissionBps: payment.trip.commissionBps,
        method: "CARD",
        paymentId: payment.id,
        providerRef: parsed.providerRef,
        note: "card-webhook",
      });
    } else if (parsed.status === "FAILED" || parsed.status === "CANCELLED") {
      await markCardPaymentFailed({
        tripId: payment.tripId,
        paymentId: payment.id,
        note: `Card ${parsed.status}`,
      });
    }

    return new NextResponse("OK", { status: 200 });
  } catch (e) {
    console.error("[card webhook]", e);
    return new NextResponse("Error", { status: 500 });
  }
}
