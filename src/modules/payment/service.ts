import { prisma } from "@/lib/prisma";
import { createTripPayFastCheckout, isPayFastConfigured } from "@/lib/payfast";

export async function settleTripPayment(params: { tripId: string; actorId: string }) {
  const trip = await prisma.trip.findUnique({
    where: { id: params.tripId },
    include: { driver: true, payments: true },
  });
  if (!trip || !trip.driverId) throw new Error("NOT_FOUND");

  const existingCompleted = trip.payments.find((p) => p.status === "COMPLETED");
  if (existingCompleted && trip.status === "PAID") return { trip, payment: existingCompleted };

  if (trip.paymentMethod === "CASH") {
    return finalizePaidTrip({
      tripId: trip.id,
      driverId: trip.driverId,
      fareCents: trip.fareCents,
      commissionBps: trip.commissionBps,
      method: "CASH",
    });
  }

  // PayFast: create pending payment; completion via webhook or simulate
  let payment = trip.payments.find((p) => p.status === "PENDING");
  if (!payment) {
    payment = await prisma.payment.create({
      data: {
        tripId: trip.id,
        method: "PAYFAST",
        status: "PENDING",
        amountCents: trip.fareCents,
      },
    });
  }

  if (!isPayFastConfigured()) {
    // Sandbox/dev: simulate successful PayFast
    return finalizePaidTrip({
      tripId: trip.id,
      driverId: trip.driverId,
      fareCents: trip.fareCents,
      commissionBps: trip.commissionBps,
      method: "PAYFAST",
      paymentId: payment.id,
    });
  }

  return { trip, payment, awaitingPayFast: true };
}

export async function initiatePayFast(params: { tripId: string; customerEmail?: string | null; customerName?: string | null; customerPhone?: string | null }) {
  const trip = await prisma.trip.findUnique({ where: { id: params.tripId } });
  if (!trip) throw new Error("NOT_FOUND");
  if (!["COMPLETED", "FAILED_PAYMENT"].includes(trip.status) && trip.paymentMethod !== "PAYFAST") {
    // allow initiate after complete or if method is payfast
  }

  let payment = await prisma.payment.findFirst({
    where: { tripId: trip.id, method: "PAYFAST", status: "PENDING" },
  });
  if (!payment) {
    payment = await prisma.payment.create({
      data: {
        tripId: trip.id,
        method: "PAYFAST",
        status: "PENDING",
        amountCents: trip.fareCents,
      },
    });
  }

  const checkout = createTripPayFastCheckout({
    paymentId: payment.id,
    tripId: trip.id,
    amountCents: trip.fareCents,
    itemName: `Ride to ${trip.dropoffAddress}`,
    email: params.customerEmail,
    name: params.customerName,
    phone: params.customerPhone,
  });

  if (checkout.simulated) {
    return finalizePaidTrip({
      tripId: trip.id,
      driverId: trip.driverId!,
      fareCents: trip.fareCents,
      commissionBps: trip.commissionBps,
      method: "PAYFAST",
      paymentId: payment.id,
    });
  }

  return { payment, checkout };
}

export async function finalizePaidTrip(params: {
  tripId: string;
  driverId: string;
  fareCents: number;
  commissionBps: number;
  method: "CASH" | "PAYFAST";
  paymentId?: string;
}) {
  const commissionCents = Math.round((params.fareCents * params.commissionBps) / 10000);
  const driverEarn = params.fareCents - commissionCents;

  return prisma.$transaction(async (tx) => {
    const payment = params.paymentId
      ? await tx.payment.update({
          where: { id: params.paymentId },
          data: { status: "COMPLETED" },
        })
      : await tx.payment.create({
          data: {
            tripId: params.tripId,
            method: params.method,
            status: "COMPLETED",
            amountCents: params.fareCents,
          },
        });

    await tx.trip.update({
      where: { id: params.tripId },
      data: { status: "PAID", paidAt: new Date() },
    });

    await tx.commission.upsert({
      where: { tripId: params.tripId },
      create: {
        tripId: params.tripId,
        driverId: params.driverId,
        rateBps: params.commissionBps,
        fareCents: params.fareCents,
        amountCents: commissionCents,
      },
      update: {
        amountCents: commissionCents,
        fareCents: params.fareCents,
      },
    });

    let wallet = await tx.wallet.findUnique({ where: { driverId: params.driverId } });
    if (!wallet) {
      wallet = await tx.wallet.create({
        data: { driverId: params.driverId, availableCents: 0 },
      });
    }
    const balanceAfter = wallet.availableCents + driverEarn;
    await tx.wallet.update({
      where: { id: wallet.id },
      data: { availableCents: balanceAfter },
    });
    await tx.walletLedgerEntry.create({
      data: {
        walletId: wallet.id,
        tripId: params.tripId,
        type: "TRIP_EARNING",
        amountCents: driverEarn,
        balanceAfter,
        note: `90% of fare after ${params.commissionBps / 100}% commission`,
      },
    });

    await tx.tripEvent.create({
      data: { tripId: params.tripId, status: "PAID", note: params.method },
    });

    return { payment, commissionCents, driverEarn };
  });
}

export async function confirmCashPayment(tripId: string) {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip || !trip.driverId) throw new Error("NOT_FOUND");
  if (trip.paymentMethod !== "CASH") throw new Error("NOT_CASH");
  if (!["COMPLETED", "FAILED_PAYMENT"].includes(trip.status) && trip.status !== "PAID") {
    if (trip.status !== "COMPLETED") throw new Error("INVALID_STATUS");
  }
  return finalizePaidTrip({
    tripId: trip.id,
    driverId: trip.driverId,
    fareCents: trip.fareCents,
    commissionBps: trip.commissionBps,
    method: "CASH",
  });
}
