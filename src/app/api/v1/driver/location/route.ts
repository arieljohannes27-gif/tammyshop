import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateDriverLocation } from "@/modules/trip/service";

const schema = z.object({ lat: z.number(), lng: z.number() });

export async function POST(req: Request) {
  try {
    const session = await requireRole("DRIVER");
    const body = schema.parse(await req.json());
    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    if (!driver) return NextResponse.json({ error: "No profile" }, { status: 400 });
    const updated = await updateDriverLocation({
      driverProfileId: driver.id,
      lat: body.lat,
      lng: body.lng,
    });
    return NextResponse.json({ driver: updated });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
