import { NextResponse } from "next/server";
import { authErrorResponse, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCardPaymentProvider } from "@mitchellscab/payments";
import { buildEmptyDaySeries, dayKey, parseSeriesDays } from "@/lib/finance-series";
import { startOfDay, subDays } from "date-fns";

export async function GET(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const days = parseSeriesDays(searchParams.get("days"), 14);
    const since = subDays(startOfDay(new Date()), days - 1);

    const [
      trips,
      payments,
      commissions,
      drivers,
      customers,
      completed,
      pendingDrivers,
      openTickets,
      activeTrips,
      awaitingPayment,
      pendingWithdrawals,
      seriesPayments,
      seriesTrips,
      seriesCommissions,
    ] = await Promise.all([
      prisma.trip.count(),
      prisma.payment.findMany({ where: { status: "COMPLETED" } }),
      prisma.commission.findMany(),
      prisma.driverProfile.count({ where: { status: "APPROVED" } }),
      prisma.customerProfile.count(),
      prisma.trip.count({ where: { status: { in: ["PAID", "RATED"] } } }),
      prisma.driverProfile.count({ where: { status: "PENDING" } }),
      prisma.supportTicket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
      prisma.trip.count({
        where: {
          status: {
            in: ["SEARCHING", "ACCEPTED", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED", "IN_PROGRESS"],
          },
        },
      }),
      prisma.trip.count({ where: { status: { in: ["COMPLETED", "FAILED_PAYMENT"] } } }),
      prisma.withdrawalRequest.count({ where: { status: "PENDING" } }),
      prisma.payment.findMany({
        where: { status: "COMPLETED", createdAt: { gte: since } },
        select: {
          amountCents: true,
          method: true,
          createdAt: true,
          trip: { select: { paidAt: true } },
        },
      }),
      prisma.trip.findMany({
        where: {
          status: { in: ["PAID", "RATED"] },
          OR: [{ paidAt: { gte: since } }, { completedAt: { gte: since } }],
        },
        select: {
          fareCents: true,
          commissionBps: true,
          paidAt: true,
          completedAt: true,
          driverId: true,
        },
      }),
      prisma.commission.findMany({
        where: { createdAt: { gte: since } },
        select: {
          amountCents: true,
          fareCents: true,
          driverId: true,
          driver: { select: { user: { select: { fullName: true } } } },
        },
      }),
    ]);

    const gmvCents = payments.reduce((n, p) => n + p.amountCents, 0);
    const commissionCents = commissions.reduce((n, c) => n + c.amountCents, 0);
    const cashCents = payments.filter((p) => p.method === "CASH").reduce((n, p) => n + p.amountCents, 0);
    const cardCents = payments
      .filter((p) => p.method === "CARD" || p.method === "PAYFAST")
      .reduce((n, p) => n + p.amountCents, 0);

    const series = buildEmptyDaySeries(days);
    const byDate = new Map(series.map((row) => [row.date, row]));

    for (const p of seriesPayments) {
      const key = dayKey(p.trip?.paidAt, p.createdAt);
      if (!key) continue;
      const row = byDate.get(key);
      if (!row) continue;
      row.gmvCents += p.amountCents;
      if (p.method === "CASH") row.cashCents += p.amountCents;
      if (p.method === "CARD" || p.method === "PAYFAST") row.cardCents += p.amountCents;
    }

    for (const t of seriesTrips) {
      const key = dayKey(t.paidAt || t.completedAt);
      if (!key) continue;
      const row = byDate.get(key);
      if (!row) continue;
      const platform = Math.round((t.fareCents * t.commissionBps) / 10000);
      row.tripCount += 1;
      row.commissionCents += platform;
      row.driverEarningsCents += t.fareCents - platform;
    }

    const driverTotals = new Map<string, { name: string; earningsCents: number }>();
    for (const c of seriesCommissions) {
      const kept = c.fareCents - c.amountCents;
      const existing = driverTotals.get(c.driverId);
      if (existing) {
        existing.earningsCents += kept;
      } else {
        driverTotals.set(c.driverId, {
          name: c.driver.user.fullName.split(" ")[0] || "Driver",
          earningsCents: kept,
        });
      }
    }

    const topDrivers = [...driverTotals.values()]
      .sort((a, b) => b.earningsCents - a.earningsCents)
      .slice(0, 8);

    const windowGmv = series.reduce((n, r) => n + r.gmvCents, 0);
    const windowCommission = series.reduce((n, r) => n + r.commissionCents, 0);
    const windowDriver = series.reduce((n, r) => n + r.driverEarningsCents, 0);
    const windowTrips = series.reduce((n, r) => n + r.tripCount, 0);

    return NextResponse.json({
      report: {
        trips,
        completed,
        drivers,
        customers,
        gmvCents,
        commissionCents,
        cashCents,
        cardCents,
        /** @deprecated use cardCents */
        payfastCents: cardCents,
      },
      window: {
        days,
        gmvCents: windowGmv,
        commissionCents: windowCommission,
        driverEarningsCents: windowDriver,
        tripCount: windowTrips,
      },
      series,
      topDrivers,
      queues: {
        pendingDrivers,
        openTickets,
        activeTrips,
        awaitingPayment,
        pendingWithdrawals,
      },
      payments: getCardPaymentProvider().getConfigStatus(),
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
