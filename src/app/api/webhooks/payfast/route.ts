import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isPayFastConfigured, verifyPayFastItnSignature } from "@/lib/payfast";
import { finalizePaidTrip } from "@/modules/payment/service";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const data: Record<string, string> = {};
    form.forEach((v, k) => {
      data[k] = String(v);
    });

    if (isPayFastConfigured()) {
      const ok = verifyPayFastItnSignature(data, process.env.PAYFAST_PASSPHRASE);
      if (!ok) return new NextResponse("Invalid signature", { status: 400 });
    }

    const paymentId = data.m_payment_id || data.custom_str2;
    const paymentStatus = data.payment_status;
    if (!paymentId) return new NextResponse("Missing payment id", { status: 400 });

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: { trip: true },
    });
    if (!payment?.trip?.driverId) return new NextResponse("OK", { status: 200 });

    if (paymentStatus === "COMPLETE" || !isPayFastConfigured()) {
      await finalizePaidTrip({
        tripId: payment.tripId,
        driverId: payment.trip.driverId,
        fareCents: payment.amountCents,
        commissionBps: payment.trip.commissionBps,
        method: "PAYFAST",
        paymentId: payment.id,
      });
      await prisma.payment.update({
        where: { id: payment.id },
        data: { payfastPaymentId: data.pf_payment_id || null },
      });
    }

    return new NextResponse("OK", { status: 200 });
  } catch (e) {
    console.error("[payfast webhook]", e);
    return new NextResponse("Error", { status: 500 });
  }
}
