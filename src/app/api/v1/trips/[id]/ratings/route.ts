import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const body = z
      .object({ stars: z.number().int().min(1).max(5), comment: z.string().max(500).optional() })
      .parse(await req.json());

    const trip = await prisma.trip.findUnique({
      where: { id },
      include: { customer: true, driver: true },
    });
    if (!trip || !trip.driverId) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (!["PAID", "COMPLETED", "RATED"].includes(trip.status)) {
      return NextResponse.json({ error: "Trip not rateable yet" }, { status: 400 });
    }

    let toUserId: string | null = null;
    if (session.role === "CUSTOMER" && trip.customer.userId === session.userId) {
      toUserId = trip.driver!.userId;
    } else if (session.role === "DRIVER" && trip.driver?.userId === session.userId) {
      toUserId = trip.customer.userId;
    } else {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const rating = await prisma.rating.create({
      data: {
        tripId: id,
        fromUserId: session.userId,
        toUserId,
        stars: body.stars,
        comment: body.comment,
      },
    });

    if (session.role === "CUSTOMER" && trip.driverId) {
      const agg = await prisma.rating.aggregate({
        where: { toUserId },
        _avg: { stars: true },
        _count: true,
      });
      await prisma.driverProfile.update({
        where: { id: trip.driverId },
        data: {
          ratingAvg: agg._avg.stars || 5,
          ratingCount: agg._count,
        },
      });
    }

    await prisma.trip.update({ where: { id }, data: { status: "RATED" } });
    return NextResponse.json({ rating }, { status: 201 });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
