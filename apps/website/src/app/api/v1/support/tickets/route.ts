import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await requireSession();
    const isStaff = ["SUPPORT", "ADMIN", "SUPER_ADMIN", "DISPATCHER"].includes(session.role);
    const tickets = await prisma.supportTicket.findMany({
      where: isStaff ? {} : { openerId: session.userId },
      include: {
        messages: { orderBy: { createdAt: "asc" } },
        opener: { select: { id: true, fullName: true, email: true, role: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ tickets });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const body = z
      .object({
        subject: z.string().min(3),
        body: z.string().min(3),
        tripId: z.string().uuid().optional(),
      })
      .parse(await req.json());

    let communityId = session.communityId ?? null;
    if (body.tripId) {
      const trip = await prisma.trip.findUnique({
        where: { id: body.tripId },
        select: { communityId: true },
      });
      if (trip?.communityId) communityId = trip.communityId;
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        openerId: session.userId,
        communityId: communityId ?? undefined,
        subject: body.subject,
        tripId: body.tripId,
        messages: {
          create: { senderId: session.userId, body: body.body },
        },
      },
      include: { messages: true },
    });
    return NextResponse.json({ ticket }, { status: 201 });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
