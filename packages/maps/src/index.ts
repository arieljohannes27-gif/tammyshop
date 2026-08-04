import type { MapsPort } from "./types";
import { createGoogleMapsAdapter } from "./adapters/google";

let cached: MapsPort | null = null;

export function getMaps(): MapsPort {
  if (!cached) {
    cached = createGoogleMapsAdapter();
  }
  return cached;
}

export type { MapsPort, LatLng, PlaceSuggestion, RouteResult } from "./types";
export { haversineMeters } from "./types";
