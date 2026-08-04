import { prisma } from "@/lib/prisma";
import { getCardPaymentProvider } from "@mitchellscab/payments";
import { notifyUser } from "@mitchellscab/notifications";
import { isCardPaymentMethod, phaseForStatus } from "@mitchellscab/journey";

export async function settleTripPayment(params: { tripId: string; actorId: string }) {
  const trip = await prisma.trip.findUnique({
    where: { id: params.tripId },
    include: { driver: true, payments: true },
  });
  if (!trip || !trip.driverId) throw new Error("NOT_FOUND");

  const existingCompleted = trip.payments.find((p) => p.status === "COMPLETED");
  if (existingCompleted && trip.status === "PAID") return { trip, payment: existingCompleted };

  const phase = phaseForStatus("COMPLETED");
  await prisma.trip.update({
    where: { id: trip.id },
    data: { phase },
  });

  if (trip.paymentMethod === "CASH") {
    let payment = trip.payments.find((p) => p.method === "CASH" && p.status === "PENDING");
    if (!payment) {
      payment = await prisma.payment.create({
        data: {
          tripId: trip.id,
          method: "CASH",
          status: "PENDING",
          amountCents: trip.fareCents,
        },
      });
    }
    return { trip, payment, awaitingCash: true };
  }

  if (!isCardPaymentMethod(trip.paymentMethod)) {
    throw new Error("UNSUPPORTED_PAYMENT");
  }

  let payment = trip.payments.find(
    (p) => isCardPaymentMethod(p.method) && p.status === "PENDING",
  );
  if (!payment) {
    payment = await prisma.payment.create({
      data: {
        tripId: trip.id,
        method: "CARD",
        status: "PENDING",
        amountCents: trip.fareCents,
        provider: getCardPaymentProvider().id,
      },
    });
  }

  return { trip, payment, awaitingCard: true };
}

/** Start card checkout via PaymentPort (provider hidden from callers). */
export async function initiateCardCheckout(params: {
  tripId: string;
  customerEmail?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
}) {
  const trip = await prisma.trip.findUnique({ where: { id: params.tripId } });
  if (!trip) throw new Error("NOT_FOUND");
  if (!trip.driverId) throw new Error("NO_DRIVER");
  if (!isCardPaymentMethod(trip.paymentMethod)) throw new Error("NOT_CARD");
  if (!["COMPLETED", "FAILED_PAYMENT"].includes(trip.status)) {
    throw new Error("INVALID_STATUS");
  }
  if (trip.status === "PAID" || trip.status === "RATED") {
    throw new Error("ALREADY_PAID");
  }

  let payment = await prisma.payment.findFirst({
    where: {
      tripId: trip.id,
      method: { in: ["CARD", "PAYFAST"] },
      status: "PENDING",
    },
  });
  if (!payment) {
    payment = await prisma.payment.create({
      data: {
        tripId: trip.id,
        method: "CARD",
        status: "PENDING",
        amountCents: trip.fareCents,
        provider: getCardPaymentProvider().id,
      },
    });
  } else if (payment.amountCents !== trip.fareCents) {
    payment = await prisma.payment.update({
      where: { id: payment.id },
      data: { amountCents: trip.fareCents },
    });
  }

  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const provider = getCardPaymentProvider();
  const checkout = provider.createCheckout({
    paymentId: payment.id,
    journeyId: trip.id,
    amountCents: trip.fareCents,
    itemName: `Ride to ${trip.dropoffAddress}`,
    returnUrl: `${base}/customer/trips/${trip.id}?paid=1`,
    cancelUrl: `${base}/customer/trips/${trip.id}?paid=0`,
    customer: {
      email: params.customerEmail,
      name: params.customerName,
      phone: params.customerPhone,
    },
  });

  if (checkout.simulated && provider.allowSimulation()) {
    const result = await finalizePaidTrip({
      tripId: trip.id,
      driverId: trip.driverId,
      fareCents: trip.fareCents,
      commissionBps: trip.commissionBps,
      method: "CARD",
      paymentId: payment.id,
      note: "dev-simulate",
    });
    return {
      payment: result.payment,
      checkout: {
        action: checkout.actionUrl,
        fields: checkout.fields,
        simulated: true,
        provider: checkout.provider,
      },
      simulated: true,
    };
  }

  if (checkout.simulated) {
    throw new Error("CARD_PROVIDER_NOT_CONFIGURED");
  }

  return {
    payment,
    checkout: {
      action: checkout.actionUrl,
      fields: checkout.fields,
      simulated: false,
      provider: checkout.provider,
    },
    simulated: false,
  };
}

/** @deprecated Use initiateCardCheckout */
export const initiatePayFast = initiateCardCheckout;

export async function finalizePaidTrip(params: {
  tripId: string;
  driverId: string;
  fareCents: number;
  commissionBps: number;
  method: "CASH" | "CARD" | "PAYFAST";
  paymentId?: string;
  note?: string;
  providerRef?: string | null;
  /** @deprecated use providerRef */
  payfastPaymentId?: string | null;
}) {
  const commissionCents = Math.round((params.fareCents * params.commissionBps) / 10000);
  const driverEarn = params.fareCents - commissionCents;
  const providerRef = params.providerRef ?? params.payfastPaymentId ?? null;
  const method = params.method === "PAYFAST" ? "CARD" : params.method;
  const provider = isCardPaymentMethod(method) ? getCardPaymentProvider().id : null;

  const settled = await prisma.$transaction(async (tx) => {
    const trip = await tx.trip.findUnique({
      where: { id: params.tripId },
      include: { customer: true, driver: true },
    });
    if (!trip) throw new Error("NOT_FOUND");

    if (trip.status === "PAID" || trip.status === "RATED") {
      const existing = await tx.payment.findFirst({
        where: { tripId: trip.id, status: "COMPLETED" },
      });
      return {
        payment: existing,
        commissionCents,
        driverEarn,
        alreadyPaid: true,
        customerUserId: trip.customer.userId,
        driverUserId: trip.driver?.userId ?? null,
      };
    }

    if (params.paymentId) {
      const existingPayment = await tx.payment.findUnique({ where: { id: params.paymentId } });
      if (existingPayment?.status === "COMPLETED") {
        return {
          payment: existingPayment,
          commissionCents,
          driverEarn,
          alreadyPaid: true,
          customerUserId: trip.customer.userId,
          driverUserId: trip.driver?.userId ?? null,
        };
      }
    }

    const payment = params.paymentId
      ? await tx.payment.update({
          where: { id: params.paymentId },
          data: {
            status: "COMPLETED",
            method,
            amountCents: params.fareCents,
            ...(provider ? { provider } : {}),
            ...(providerRef
              ? { providerRef, payfastPaymentId: providerRef }
              : {}),
          },
        })
      : await tx.payment.create({
          data: {
            tripId: params.tripId,
            method,
            status: "COMPLETED",
            amountCents: params.fareCents,
            provider: provider || undefined,
            providerRef: providerRef || undefined,
            payfastPaymentId: providerRef || undefined,
          },
        });

    const phase = phaseForStatus("PAID");
    await tx.trip.update({
      where: { id: params.tripId },
      data: { status: "PAID", phase, paidAt: new Date() },
    });
    await tx.tripRequest.update({
      where: { id: trip.requestId },
      data: { status: "PAID", phase },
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

    const priorEarn = await tx.walletLedgerEntry.findFirst({
      where: { tripId: params.tripId, type: "TRIP_EARNING" },
    });
    if (!priorEarn) {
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
    }

    await tx.tripEvent.create({
      data: {
        tripId: params.tripId,
        status: "PAID",
        note: params.note || params.method,
      },
    });

    return {
      payment,
      commissionCents,
      driverEarn,
      alreadyPaid: false,
      customerUserId: trip.customer.userId,
      driverUserId: trip.driver?.userId ?? null,
    };
  });

  if (!settled.alreadyPaid) {
    const link = `/customer/trips/${params.tripId}`;
    await notifyUser(settled.customerUserId, "Payment received", "Thanks — your ride is paid.", {
      link,
    }).catch(() => undefined);
    if (settled.driverUserId) {
      await notifyUser(
        settled.driverUserId,
        "Trip paid",
        "Your earnings for this trip are in your wallet.",
        { link: `/driver/trips/${params.tripId}` },
      ).catch(() => undefined);
    }
  }

  return settled;
}

export async function markCardPaymentFailed(params: {
  tripId: string;
  paymentId: string;
  note?: string;
}) {
  return prisma.$transaction(async (tx) => {
    const trip = await tx.trip.findUnique({ where: { id: params.tripId } });
    if (!trip) throw new Error("NOT_FOUND");
    if (trip.status === "PAID" || trip.status === "RATED") {
      return { alreadyPaid: true };
    }

    await tx.payment.update({
      where: { id: params.paymentId },
      data: { status: "FAILED" },
    });

    if (trip.status === "COMPLETED" || trip.status === "FAILED_PAYMENT") {
      const phase = phaseForStatus("FAILED_PAYMENT");
      await tx.trip.update({
        where: { id: trip.id },
        data: { status: "FAILED_PAYMENT", phase },
      });
      await tx.tripEvent.create({
        data: {
          tripId: trip.id,
          status: "FAILED_PAYMENT",
          note: params.note || "Card payment failed",
        },
      });
    }

    return { failed: true };
  });
}

/** @deprecated Use markCardPaymentFailed */
export const markPayFastFailed = markCardPaymentFailed;

export async function confirmCashPayment(tripId: string, actorUserId?: string) {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: { customer: true, driver: true },
  });
  if (!trip || !trip.driverId) throw new Error("NOT_FOUND");
  if (trip.status === "PAID" || trip.status === "RATED") {
    return { alreadyPaid: true };
  }
  if (trip.status !== "COMPLETED" && trip.status !== "FAILED_PAYMENT") {
    throw new Error("INVALID_STATUS");
  }

  if (actorUserId) {
    const isCustomer = trip.customer.userId === actorUserId;
    const isDriver = trip.driver?.userId === actorUserId;
    if (!isCustomer && !isDriver) throw new Error("FORBIDDEN");
  }

  // Y1A — allow cash escape after card failure / unpaid card completion
  if (trip.paymentMethod !== "CASH") {
    if (trip.status !== "FAILED_PAYMENT" && trip.status !== "COMPLETED") {
      throw new Error("NOT_CASH");
    }
    await prisma.trip.update({
      where: { id: trip.id },
      data: { paymentMethod: "CASH" },
    });
    await prisma.payment.updateMany({
      where: {
        tripId: trip.id,
        method: { in: ["CARD", "PAYFAST"] },
        status: { in: ["PENDING", "FAILED"] },
      },
      data: { status: "FAILED" },
    });
  }

  const pending = await prisma.payment.findFirst({
    where: { tripId: trip.id, method: "CASH", status: "PENDING" },
  });

  return finalizePaidTrip({
    tripId: trip.id,
    driverId: trip.driverId,
    fareCents: trip.fareCents,
    commissionBps: trip.commissionBps,
    method: "CASH",
    paymentId: pending?.id,
    note: "cash-confirm",
  });
}

export function paymentEnvSummary() {
  const s = getCardPaymentProvider().getConfigStatus();
  return {
    provider: s.provider,
    configured: s.configured,
    simulationAllowed: s.simulationAllowed,
    productionSafe: s.productionSafe,
    liveReady: s.liveReady,
    sandbox: s.sandbox,
    appUrl: s.appUrl,
    checklist: s.checklist,
  };
}
