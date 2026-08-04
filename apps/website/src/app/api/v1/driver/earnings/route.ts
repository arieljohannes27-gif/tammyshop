import { NextResponse } from "next/server";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay, startOfWeek, startOfMonth, subDays } from "date-fns";
import { buildEmptyDaySeries, dayKey, parseSeriesDays } from "@/lib/finance-series";

export async function GET(req: Request) {
  try {
    const session = await requireRole("DRIVER");
    const { searchParams } = new URL(req.url);
    const days = parseSeriesDays(searchParams.get("days"), 14);

    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.userId },
      include: { wallet: true, commissions: true },
    });
    if (!driver) return NextResponse.json({ error: "No profile" }, { status: 400 });

    const since = subDays(startOfDay(new Date()), days - 1);

    const now = new Date();
    const dayStart = startOfDay(now);
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const monthStart = startOfMonth(now);

    const earnCents = (t: { fareCents: number; commissionBps: number }) =>
      t.fareCents - Math.round((t.fareCents * t.commissionBps) / 10000);

    // Settled trips — series window + month totals + recent list
    const settled = await prisma.trip.findMany({
      where: { driverId: driver.id, status: { in: ["PAID", "RATED"] } },
      orderBy: { paidAt: "desc" },
      take: 400,
      select: {
        id: true,
        dropoffAddress: true,
        fareCents: true,
        commissionBps: true,
        paidAt: true,
        completedAt: true,
        status: true,
      },
    });

    const settledAt = (t: (typeof settled)[number]) => t.paidAt || t.completedAt;

    const sumSince = (sinceDate: Date) =>
      settled
        .filter((t) => {
          const at = settledAt(t);
          return at && at >= sinceDate;
        })
        .reduce((n, t) => n + earnCents(t), 0);

    const commissionPaid = driver.commissions.reduce((n, c) => n + c.amountCents, 0);
    const youKeptTotal = driver.commissions.reduce((n, c) => n + (c.fareCents - c.amountCents), 0);
    const recentTrips = settled.slice(0, 10);
    const trips = settled.filter((t) => {
      const at = settledAt(t);
      return at && at >= since;
    });

    const withdrawals = await prisma.withdrawalRequest.findMany({
      where: { driverId: driver.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const series = buildEmptyDaySeries(days);
    const byDate = new Map(series.map((row) => [row.date, row]));
    for (const t of trips) {
      const key = dayKey(t.paidAt || t.completedAt);
      if (!key) continue;
      const row = byDate.get(key);
      if (!row) continue;
      const kept = earnCents(t);
      const platform = t.fareCents - kept;
      row.driverEarningsCents += kept;
      row.commissionCents += platform;
      row.gmvCents += t.fareCents;
      row.tripCount += 1;
    }

    const dailySeries = series.map((row) => ({
      date: row.date,
      label: row.label,
      youKeptCents: row.driverEarningsCents,
      platformCents: row.commissionCents,
      fareCents: row.gmvCents,
      tripCount: row.tripCount,
    }));

    const recent = recentTrips.map((t) => ({
      id: t.id,
      dropoffAddress: t.dropoffAddress,
      fareCents: t.fareCents,
      youEarnCents: earnCents(t),
      platformCents: t.fareCents - earnCents(t),
      paidAt: t.paidAt,
      status: t.status,
    }));

    return NextResponse.json({
      wallet: driver.wallet,
      earnings: {
        dayCents: sumSince(dayStart),
        weekCents: sumSince(weekStart),
        monthCents: sumSince(monthStart),
      },
      youKeptTotalCents: youKeptTotal,
      commissionPaidCents: commissionPaid,
      split: { driverPercent: 90, platformPercent: 10 },
      days,
      dailySeries,
      recent,
      withdrawals,
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
