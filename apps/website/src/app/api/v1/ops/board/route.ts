import { NextResponse } from "next/server";
import { authErrorResponse, requireOps } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const LIVE_STATUSES = [
  "SEARCHING",
  "ACCEPTED",
  "DRIVER_EN_ROUTE",
  "DRIVER_ARRIVED",
  "IN_PROGRESS",
] as const;

const PAY_WAIT_STATUSES = ["COMPLETED", "FAILED_PAYMENT"] as const;

const BUSY_STATUSES = [
  "ACCEPTED",
  "DRIVER_EN_ROUTE",
  "DRIVER_ARRIVED",
  "IN_PROGRESS",
] as const;

function isSosSubject(subject: string) {
  const s = subject.toLowerCase();
  return s.includes("sos") || s.includes("emergency") || s.includes("unsafe");
}

function isLostPropertySubject(subject: string) {
  const s = subject.toLowerCase();
  return s.includes("lost property") || s.includes("lost item") || s.includes("left behind");
}

export async function GET() {
  try {
    await requireOps();

    const [trips, drivers, openTickets] = await Promise.all([
      prisma.trip.findMany({
        where: {
          status: { in: [...LIVE_STATUSES, ...PAY_WAIT_STATUSES] },
        },
        include: {
          customer: { include: { user: { select: { id: true, fullName: true, phone: true, email: true } } } },
          driver: { include: { user: { select: { id: true, fullName: true, phone: true, email: true } } } },
          vehicle: true,
          payments: { orderBy: { createdAt: "desc" }, take: 2 },
        },
        orderBy: { updatedAt: "desc" },
        take: 120,
      }),
      prisma.driverProfile.findMany({
        where: { status: "APPROVED" },
        include: {
          user: { select: { id: true, fullName: true, phone: true, email: true } },
          vehicles: { where: { isActive: true }, take: 3 },
          trips: {
            where: { status: { in: [...BUSY_STATUSES] } },
            select: {
              id: true,
              status: true,
              pickupAddress: true,
              dropoffAddress: true,
            },
            take: 1,
          },
        },
        orderBy: [{ isOnline: "desc" }, { updatedAt: "desc" }],
        take: 200,
      }),
      prisma.supportTicket.findMany({
        where: { status: { in: ["OPEN", "IN_PROGRESS"] } },
        include: {
          opener: { select: { id: true, fullName: true, phone: true, email: true, role: true } },
          messages: { orderBy: { createdAt: "desc" }, take: 1 },
        },
        orderBy: { updatedAt: "desc" },
        take: 80,
      }),
    ]);

    const sosTickets = openTickets.filter((t) => isSosSubject(t.subject));
    const lostPropertyTickets = openTickets.filter((t) => isLostPropertySubject(t.subject));

    const driverRows = drivers.map((d) => {
      const currentTrip = d.trips[0] ?? null;
      return {
        id: d.id,
        userId: d.userId,
        fullName: d.user.fullName,
        phone: d.user.phone,
        email: d.user.email,
        isOnline: d.isOnline,
        ratingAvg: d.ratingAvg,
        lastLat: d.lastLat,
        lastLng: d.lastLng,
        lastLocationAt: d.lastLocationAt,
        vehicles: d.vehicles,
        currentTrip,
        busy: Boolean(currentTrip),
      };
    });

    const onlineDrivers = driverRows.filter((d) => d.isOnline && !d.busy).length;
    const busyDrivers = driverRows.filter((d) => d.busy).length;
    const searching = trips.filter((t) => t.status === "SEARCHING").length;
    const activeTrips = trips.filter((t) =>
      (LIVE_STATUSES as readonly string[]).includes(t.status),
    ).length;

    return NextResponse.json({
      kpis: {
        activeTrips,
        searching,
        onlineDrivers,
        busyDrivers,
        openSos: sosTickets.length,
        openLostProperty: lostPropertyTickets.length,
      },
      trips,
      drivers: driverRows,
      sosTickets,
      lostPropertyTickets,
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
