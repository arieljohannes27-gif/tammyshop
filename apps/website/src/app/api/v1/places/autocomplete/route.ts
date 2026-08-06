import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireSession } from "@/lib/auth";
import { autocompletePlaces, resolvePlaceDetails, reverseGeocodePlace } from "@/lib/places";
import { locationEngineStatus } from "@mitchellscab/maps";

export async function GET(req: Request) {
  try {
    await requireSession();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const placeId = searchParams.get("placeId");
    const sessionToken = searchParams.get("sessionToken") || undefined;
    const biasLat = searchParams.get("biasLat");
    const biasLng = searchParams.get("biasLng");
    const bias =
      biasLat && biasLng
        ? { lat: Number(biasLat), lng: Number(biasLng) }
        : undefined;

    if (placeId) {
      const place = await resolvePlaceDetails(placeId);
      if (!place) return NextResponse.json({ error: "Place not found" }, { status: 404 });
      return NextResponse.json({ place });
    }

    const places = await autocompletePlaces(q, bias, sessionToken);
    return NextResponse.json({
      places,
      engine: locationEngineStatus(),
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Places lookup failed" }, { status: 500 });
  }
}

const resolveSchema = z.object({ placeId: z.string().min(1) });
const reverseSchema = z.object({ lat: z.number(), lng: z.number() });

export async function POST(req: Request) {
  try {
    await requireSession();
    const json = await req.json();

    if (json && typeof json === "object" && "lat" in json && "lng" in json && !("placeId" in json)) {
      const body = reverseSchema.parse(json);
      const place = await reverseGeocodePlace(body);
      if (!place) return NextResponse.json({ error: "Could not resolve location" }, { status: 404 });
      return NextResponse.json({ place });
    }

    const body = resolveSchema.parse(json);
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
