import { NextResponse } from "next/server";
import { authErrorResponse, requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        driver: { include: { user: true, vehicles: { where: { isActive: true }, take: 1 } } },
        customer: { include: { user: true } },
        vehicle: true,
        payments: true,
        commission: true,
        messages: { orderBy: { createdAt: "asc" }, take: 100 },
        events: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!trip) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const customer = await prisma.customerProfile.findUnique({ where: { userId: session.userId } });
    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    const isParty =
      (customer && trip.customerId === customer.id) ||
      (driver && trip.driverId === driver.id) ||
      ["ADMIN", "SUPER_ADMIN", "DISPATCHER", "SUPPORT"].includes(session.role);
    if (!isParty) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    return NextResponse.json({ trip });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
