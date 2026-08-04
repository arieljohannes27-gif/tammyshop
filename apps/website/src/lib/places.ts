/** @deprecated Prefer `@mitchellscab/maps` (A3). */

import { getMaps } from "@mitchellscab/maps";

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

export async function autocompletePlaces(query: string): Promise<PlaceResult[]> {
  const results = await getMaps().autocomplete(query);
  return results.map(toPlaceResult);
}

export async function resolvePlaceDetails(placeId: string): Promise<PlaceResult | null> {
  const result = await getMaps().placeDetails(placeId);
  return result ? toPlaceResult(result) : null;
}
