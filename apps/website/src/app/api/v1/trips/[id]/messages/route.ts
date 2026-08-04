import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

async function assertTripParty(tripId: string, userId: string, role: string) {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) return null;
  if (["ADMIN", "SUPER_ADMIN", "DISPATCHER", "SUPPORT"].includes(role)) return trip;
  const customer = await prisma.customerProfile.findUnique({ where: { userId } });
  const driver = await prisma.driverProfile.findUnique({ where: { userId } });
  if ((customer && trip.customerId === customer.id) || (driver && trip.driverId === driver.id)) {
    return trip;
  }
  return null;
}

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const trip = await assertTripParty(id, session.userId, session.role);
    if (!trip) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const messages = await prisma.tripMessage.findMany({
      where: { tripId: id },
      orderBy: { createdAt: "asc" },
      include: { sender: { select: { id: true, fullName: true, role: true } } },
    });
    return NextResponse.json({ messages });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const trip = await assertTripParty(id, session.userId, session.role);
    if (!trip) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const body = z.object({ body: z.string().min(1).max(1000) }).parse(await req.json());
    const message = await prisma.tripMessage.create({
      data: { tripId: id, senderId: session.userId, body: body.body },
    });
    return NextResponse.json({ message }, { status: 201 });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
