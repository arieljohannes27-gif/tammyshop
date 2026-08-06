import { NextResponse } from "next/server";
import { listLiveRideClasses } from "@/lib/ride-classes";
import { authErrorResponse, requireSession } from "@/lib/auth";

/** R1 — catalogue of bookable ride classes for the logged-in rider. */
export async function GET() {
  try {
    await requireSession();
    return NextResponse.json({ rideClasses: listLiveRideClasses() });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
