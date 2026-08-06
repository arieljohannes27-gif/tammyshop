import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await requireRole("CUSTOMER");
    const customer = await prisma.customerProfile.findUnique({
      where: { userId: session.userId },
      include: {
        recentLocations: { orderBy: { lastUsedAt: "desc" }, take: 12 },
      },
    });
    return NextResponse.json({ recents: customer?.recentLocations || [] });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

const schema = z.object({
  label: z.string().min(1).max(80),
  address: z.string().min(2).max(200),
  lat: z.number(),
  lng: z.number(),
});

/** Record a place after quote / book (L1). */
export async function POST(req: Request) {
  try {
    const session = await requireRole("CUSTOMER");
    const customer = await prisma.customerProfile.findUnique({ where: { userId: session.userId } });
    if (!customer) return NextResponse.json({ error: "No profile" }, { status: 400 });
    const body = schema.parse(await req.json());

    const existing = await prisma.recentLocation.findFirst({
      where: {
        customerId: customer.id,
        address: body.address,
      },
    });

    const recent = existing
      ? await prisma.recentLocation.update({
          where: { id: existing.id },
          data: {
            label: body.label,
            lat: body.lat,
            lng: body.lng,
            useCount: { increment: 1 },
            lastUsedAt: new Date(),
          },
        })
      : await prisma.recentLocation.create({
          data: {
            customerId: customer.id,
            label: body.label,
            address: body.address,
            lat: body.lat,
            lng: body.lng,
          },
        });

    // Cap history
    const extras = await prisma.recentLocation.findMany({
      where: { customerId: customer.id },
      orderBy: { lastUsedAt: "desc" },
      skip: 20,
      select: { id: true },
    });
    if (extras.length) {
      await prisma.recentLocation.deleteMany({
        where: { id: { in: extras.map((e) => e.id) } },
      });
    }

    return NextResponse.json({ recent }, { status: existing ? 200 : 201 });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
