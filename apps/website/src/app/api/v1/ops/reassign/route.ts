import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireOps } from "@/lib/auth";
import { opsReassignDriver } from "@/modules/trip/service";

const schema = z.object({
  tripId: z.string().uuid(),
  driverId: z.string().uuid(),
});

export async function POST(req: Request) {
  try {
    const session = await requireOps();
    const body = schema.parse(await req.json());
    const trip = await opsReassignDriver({
      tripId: body.tripId,
      driverProfileId: body.driverId,
      actorId: session.userId,
    });
    return NextResponse.json({ trip });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0]?.message || "Invalid" }, { status: 400 });
    }
    if (e instanceof Error) {
      const code = e.message;
      const messages: Record<string, string> = {
        NOT_FOUND: "Trip not found",
        TRIP_UNAVAILABLE: "Trip cannot be reassigned in this status",
        DRIVER_UNAVAILABLE: "Driver is not available",
        DRIVER_WRONG_COMMUNITY: "Driver is in a different community",
        ALREADY_ON_TRIP: "Driver is already on a trip",
        NO_VEHICLE: "Driver has no matching vehicle for this ride class",
        SAME_DRIVER: "That driver is already on this trip",
      };
      if (messages[code]) return NextResponse.json({ error: messages[code] }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Reassign failed" }, { status: 500 });
  }
}
