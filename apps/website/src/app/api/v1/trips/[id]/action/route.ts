import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { advanceTrip, cancelTrip } from "@/modules/trip/service";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  action: z.enum(["en-route", "arrived", "start", "complete", "cancel"]),
  reason: z.string().min(1).optional(),
});

export async function POST(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const body = schema.parse(await req.json());

    if (body.action === "cancel") {
      const session = await requireRole("CUSTOMER", "DRIVER", "DISPATCHER", "ADMIN", "SUPER_ADMIN");
      try {
        const trip = await cancelTrip({
          tripId: id,
          actorId: session.userId,
          role: session.role,
          reason: body.reason,
        });
        return NextResponse.json({ trip });
      } catch (err) {
        if (err instanceof Error && err.message === "FORBIDDEN") {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        if (err instanceof Error && err.message === "REASON_REQUIRED") {
          return NextResponse.json({ error: "Please choose a cancel reason" }, { status: 400 });
        }
        throw err;
      }
    }

    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    if (!driver) return NextResponse.json({ error: "Driver profile missing" }, { status: 400 });

    const trip = await advanceTrip({
      tripId: id,
      action: body.action,
      actorId: session.userId,
      driverProfileId: driver.id,
    });
    return NextResponse.json({ trip });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof Error && ["NOT_FOUND", "INVALID_TRANSITION"].includes(e.message)) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Action failed" }, { status: 500 });
  }
}
