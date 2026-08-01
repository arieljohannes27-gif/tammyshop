import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  online: z.boolean(),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await requireRole("DRIVER");
    const body = schema.parse(await req.json());
    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    if (!driver) return NextResponse.json({ error: "No profile" }, { status: 400 });
    if (driver.status !== "APPROVED") {
      return NextResponse.json({ error: "Awaiting approval" }, { status: 403 });
    }

    const updated = await prisma.driverProfile.update({
      where: { id: driver.id },
      data: {
        isOnline: body.online,
        ...(body.lat != null && body.lng != null
          ? { lastLat: body.lat, lastLng: body.lng, lastLocationAt: new Date() }
          : {}),
      },
    });
    return NextResponse.json({ driver: updated });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
