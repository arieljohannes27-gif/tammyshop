import { NextResponse } from "next/server";
import { authErrorResponse, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdmin();
    const [trips, payments, commissions, drivers, customers] = await Promise.all([
      prisma.trip.count(),
      prisma.payment.findMany({ where: { status: "COMPLETED" } }),
      prisma.commission.findMany(),
      prisma.driverProfile.count({ where: { status: "APPROVED" } }),
      prisma.customerProfile.count(),
    ]);

    const gmvCents = payments.reduce((n, p) => n + p.amountCents, 0);
    const commissionCents = commissions.reduce((n, c) => n + c.amountCents, 0);
    const cashCents = payments.filter((p) => p.method === "CASH").reduce((n, p) => n + p.amountCents, 0);
    const payfastCents = payments
      .filter((p) => p.method === "PAYFAST")
      .reduce((n, p) => n + p.amountCents, 0);

    const completed = await prisma.trip.count({
      where: { status: { in: ["PAID", "RATED", "COMPLETED"] } },
    });

    return NextResponse.json({
      report: {
        trips,
        completed,
        drivers,
        customers,
        gmvCents,
        commissionCents,
        cashCents,
        payfastCents,
      },
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
