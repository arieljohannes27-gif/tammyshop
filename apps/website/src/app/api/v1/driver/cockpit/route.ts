import { NextResponse } from "next/server";
import { startOfDay, subDays } from "date-fns";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** DS3 Phase 2 — driver business KPIs for Drive home. */
export async function GET() {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.userId },
      include: {
        community: { select: { id: true, name: true } },
        badges: { select: { id: true }, take: 1 },
      },
    });
    if (!driver) return NextResponse.json({ error: "No profile" }, { status: 400 });

    const since30 = subDays(new Date(), 30);
    const dayStart = startOfDay(new Date());

    const [offers30, trips30, tripsToday, waitingRiders, onlineDrivers] = await Promise.all([
      prisma.dispatchOffer.findMany({
        where: {
          driverId: driver.id,
          offeredAt: { gte: since30 },
          status: { in: ["ACCEPTED", "DECLINED"] },
        },
        select: { status: true },
      }),
      prisma.trip.findMany({
        where: {
          driverId: driver.id,
          createdAt: { gte: since30 },
          status: {
            in: [
              "PAID",
              "RATED",
              "COMPLETED",
              "CANCELLED_BY_DRIVER",
              "CANCELLED_BY_CUSTOMER",
              "CANCELLED_BY_DISPATCH",
              "CANCELLED_TIMEOUT",
            ],
          },
        },
        select: { status: true, durationSeconds: true, completedAt: true, paidAt: true },
      }),
      prisma.trip.count({
        where: {
          driverId: driver.id,
          status: { in: ["PAID", "RATED"] },
          OR: [{ paidAt: { gte: dayStart } }, { completedAt: { gte: dayStart } }],
        },
      }),
      prisma.trip.count({
        where: {
          communityId: driver.communityId,
          status: "SEARCHING",
        },
      }),
      prisma.driverProfile.count({
        where: {
          communityId: driver.communityId,
          status: "APPROVED",
          isOnline: true,
        },
      }),
    ]);

    const accepted = offers30.filter((o) => o.status === "ACCEPTED").length;
    const declined = offers30.filter((o) => o.status === "DECLINED").length;
    const decided = accepted + declined;
    const acceptRate = decided > 0 ? Math.round((accepted / decided) * 100) : null;

    const finished = trips30.filter((t) => t.status === "PAID" || t.status === "RATED" || t.status === "COMPLETED");
    const cancelled = trips30.filter((t) => String(t.status).startsWith("CANCELLED"));
    const completionBase = finished.length + cancelled.length;
    const completionRate =
      completionBase > 0 ? Math.round((finished.length / completionBase) * 100) : null;

    const hoursOnlineApprox =
      Math.round((finished.reduce((n, t) => n + (t.durationSeconds || 0), 0) / 3600) * 10) / 10;

    let demandLabel = "Quiet";
    let demandTone: "quiet" | "steady" | "busy" = "quiet";
    if (waitingRiders >= 3 || (waitingRiders >= 1 && onlineDrivers <= 2)) {
      demandLabel = "High demand nearby";
      demandTone = "busy";
    } else if (waitingRiders >= 1 || onlineDrivers >= 3) {
      demandLabel = "Steady";
      demandTone = "steady";
    }

    const bonusLabel = driver.badges.length
      ? "Badge bonus eligible"
      : "Complete Academy for bonuses";

    return NextResponse.json({
      cockpit: {
        tripsToday,
        acceptRate,
        completionRate,
        hoursOnlineApprox,
        ratingAvg: driver.ratingAvg,
        demandLabel,
        demandTone,
        waitingRiders,
        onlineDrivers,
        bonusLabel,
        hasBadges: driver.badges.length > 0,
        communityName: driver.community?.name || null,
      },
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
