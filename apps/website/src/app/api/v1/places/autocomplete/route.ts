import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireSession } from "@/lib/auth";
import { autocompletePlaces, resolvePlaceDetails } from "@/lib/places";

export async function GET(req: Request) {
  try {
    await requireSession();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const placeId = searchParams.get("placeId");

    if (placeId) {
      const place = await resolvePlaceDetails(placeId);
      if (!place) return NextResponse.json({ error: "Place not found" }, { status: 404 });
      return NextResponse.json({ place });
    }

    const places = await autocompletePlaces(q);
    return NextResponse.json({ places });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Places lookup failed" }, { status: 500 });
  }
}

const resolveSchema = z.object({ placeId: z.string().min(1) });

export async function POST(req: Request) {
  try {
    await requireSession();
    const body = resolveSchema.parse(await req.json());
    const place = await resolvePlaceDetails(body.placeId);
    if (!place || (place.lat === 0 && place.lng === 0)) {
      return NextResponse.json({ error: "Could not resolve place" }, { status: 404 });
    }
    return NextResponse.json({ place });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "Places lookup failed" }, { status: 500 });
  }
}
