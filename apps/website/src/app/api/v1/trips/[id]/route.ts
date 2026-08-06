import { NextResponse } from "next/server";
import { authErrorResponse, requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expireSearchingTripIfNeeded, refreshSearchingOffers } from "@/modules/trip/service";
import { estimateEtaMinutes } from "@/modules/safejourney/service";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;

    await expireSearchingTripIfNeeded(id);
    await refreshSearchingOffers(id);

    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        driver: {
          include: {
            user: true,
            vehicles: { where: { isActive: true }, take: 1 },
            badges: { orderBy: { earnedAt: "desc" }, take: 8 },
          },
        },
        customer: { include: { user: true } },
        vehicle: true,
        payments: true,
        commission: true,
        messages: {
          orderBy: { createdAt: "asc" },
          take: 100,
          include: { sender: { select: { id: true, fullName: true } } },
        },
        events: { orderBy: { createdAt: "asc" } },
        request: true,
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

    const payload: Record<string, unknown> = {
      trip,
      etaMinutes: estimateEtaMinutes(trip),
    };

    if (customer && trip.customerId === customer.id) {
      const contacts = await prisma.trustedContact.findMany({
        where: { customerId: customer.id },
        orderBy: { sortOrder: "asc" },
      });
      const primary = contacts[0];
      payload.emergency = {
        name: primary?.name || customer.emergencyName,
        phone: primary?.phone || customer.emergencyPhone,
      };
      payload.trustedContacts = contacts;
      payload.safeJourney = {
        product: "SafeJourney",
        sharePath: `/share/${trip.shareToken}`,
        disclaimer:
          "SafeJourney™ helps you share trips and reach people you trust. MitchellsCAB is not an emergency response service — call 10111 if you need police.",
      };
    }

    return NextResponse.json(payload);
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
