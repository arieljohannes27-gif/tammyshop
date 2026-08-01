import { NextResponse } from "next/server";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay, startOfWeek, startOfMonth } from "date-fns";

export async function GET() {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.userId },
      include: { wallet: true, commissions: true },
    });
    if (!driver) return NextResponse.json({ error: "No profile" }, { status: 400 });

    const trips = await prisma.trip.findMany({
      where: { driverId: driver.id, status: { in: ["PAID", "RATED", "COMPLETED"] } },
      orderBy: { completedAt: "desc" },
      take: 100,
    });

    const now = new Date();
    const dayStart = startOfDay(now);
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const monthStart = startOfMonth(now);

    const sumSince = (since: Date) =>
      trips
        .filter((t) => t.completedAt && t.completedAt >= since)
        .reduce((n, t) => n + t.fareCents - Math.round((t.fareCents * t.commissionBps) / 10000), 0);

    const commissionPaid = driver.commissions.reduce((n, c) => n + c.amountCents, 0);

    return NextResponse.json({
      wallet: driver.wallet,
      earnings: {
        dayCents: sumSince(dayStart),
        weekCents: sumSince(weekStart),
        monthCents: sumSince(monthStart),
      },
      commissionPaidCents: commissionPaid,
      trips,
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
