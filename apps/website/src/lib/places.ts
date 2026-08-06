/** Location Engine façade for the website — never call Google from here. */

import { getLocationEngine, type LatLng } from "@mitchellscab/maps";

export type PlaceResult = {
  id: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
  source: "local" | "google";
};

function toPlaceResult(p: {
  id: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
  source: "local" | "provider";
}): PlaceResult {
  return {
    ...p,
    source: p.source === "local" ? "local" : "google",
  };
}

export async function autocompletePlaces(
  query: string,
  bias?: LatLng,
  sessionToken?: string,
): Promise<PlaceResult[]> {
  const results = await getLocationEngine().autocomplete(query, {
    bias,
    sessionToken,
    limit: 8,
  });
  return results.map(toPlaceResult);
}

export async function resolvePlaceDetails(placeId: string): Promise<PlaceResult | null> {
  const result = await getLocationEngine().placeDetails(placeId);
  return result ? toPlaceResult(result) : null;
}

export async function reverseGeocodePlace(point: LatLng): Promise<PlaceResult | null> {
  const result = await getLocationEngine().reverseGeocode(point);
  return result ? toPlaceResult(result) : null;
}
