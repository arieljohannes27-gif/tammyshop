import { NextResponse } from "next/server";
import { authErrorResponse, requireOps } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    await requireOps();
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    if (q.length < 2) {
      return NextResponse.json({ trips: [], drivers: [], customers: [] });
    }

    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(q);

    const statusGuess = q.toUpperCase().replace(/\s+/g, "_");
    const knownStatuses = [
      "SEARCHING",
      "ACCEPTED",
      "DRIVER_EN_ROUTE",
      "DRIVER_ARRIVED",
      "IN_PROGRESS",
      "COMPLETED",
      "FAILED_PAYMENT",
      "CANCELLED_BY_DISPATCH",
      "CANCELLED_BY_CUSTOMER",
      "CANCELLED_BY_DRIVER",
    ];
    const statusMatch = knownStatuses.includes(statusGuess) ? statusGuess : null;

    const [trips, drivers, customers] = await Promise.all([
      prisma.trip.findMany({
        where: {
          OR: [
            ...(isUuid ? [{ id: q }] : []),
            { pickupAddress: { contains: q, mode: "insensitive" as const } },
            { dropoffAddress: { contains: q, mode: "insensitive" as const } },
            ...(statusMatch ? [{ status: statusMatch as never }] : []),
            {
              customer: {
                user: {
                  OR: [
                    { fullName: { contains: q, mode: "insensitive" as const } },
                    { phone: { contains: q } },
                  ],
                },
              },
            },
            {
              driver: {
                user: {
                  OR: [
                    { fullName: { contains: q, mode: "insensitive" as const } },
                    { phone: { contains: q } },
                  ],
                },
              },
            },
          ],
        },
        select: {
          id: true,
          status: true,
          pickupAddress: true,
          dropoffAddress: true,
          fareCents: true,
          updatedAt: true,
          customer: { select: { user: { select: { fullName: true, phone: true } } } },
          driver: { select: { user: { select: { fullName: true, phone: true } } } },
        },
        orderBy: { updatedAt: "desc" },
        take: 12,
      }),
      prisma.driverProfile.findMany({
        where: {
          status: "APPROVED",
          OR: [
            ...(isUuid ? [{ id: q }, { userId: q }] : []),
            { user: { fullName: { contains: q, mode: "insensitive" as const } } },
            { user: { phone: { contains: q } } },
            { user: { email: { contains: q, mode: "insensitive" as const } } },
          ],
        },
        select: {
          id: true,
          isOnline: true,
          ratingAvg: true,
          user: { select: { fullName: true, phone: true, email: true } },
        },
        take: 12,
      }),
      prisma.customerProfile.findMany({
        where: {
          OR: [
            ...(isUuid ? [{ id: q }, { userId: q }] : []),
            { user: { fullName: { contains: q, mode: "insensitive" as const } } },
            { user: { phone: { contains: q } } },
            { user: { email: { contains: q, mode: "insensitive" as const } } },
          ],
        },
        select: {
          id: true,
          user: { select: { fullName: true, phone: true, email: true } },
        },
        take: 12,
      }),
    ]);

    return NextResponse.json({
      trips: trips.map((t) => ({
        type: "trip" as const,
        id: t.id,
        label: `${t.status.replace(/_/g, " ")} · ${t.customer.user.fullName}`,
        detail: `${t.pickupAddress} → ${t.dropoffAddress}`,
        status: t.status,
        phone: t.customer.user.phone || t.driver?.user.phone || null,
      })),
      drivers: drivers.map((d) => ({
        type: "driver" as const,
        id: d.id,
        label: d.user.fullName,
        detail: d.isOnline ? "Online" : "Offline",
        phone: d.user.phone,
        isOnline: d.isOnline,
        ratingAvg: d.ratingAvg,
      })),
      customers: customers.map((c) => ({
        type: "customer" as const,
        id: c.id,
        label: c.user.fullName,
        detail: c.user.phone || c.user.email || "Customer",
        phone: c.user.phone,
      })),
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    console.error(e);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
