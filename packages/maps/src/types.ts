/** Maps provider port — A1. Screens never hardcode Google URLs. */

export type LatLng = { lat: number; lng: number };

export type PlaceSuggestion = {
  id: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
  source: "local" | "provider";
};

export type RouteResult = {
  distanceMeters: number;
  durationSeconds: number;
  path: LatLng[];
  source: "provider" | "estimate";
};

export interface MapsPort {
  readonly id: string;
  autocomplete(query: string, bias?: LatLng): Promise<PlaceSuggestion[]>;
  placeDetails(placeId: string): Promise<PlaceSuggestion | null>;
  route(origin: LatLng, destination: LatLng): Promise<RouteResult>;
  /** Deep link for turn-by-turn — adapter chooses Google/Apple/etc. */
  navigationUrl(destination: LatLng, origin?: LatLng | null): string;
}

export function haversineMeters(a: LatLng, b: LatLng) {
  const EARTH_KM = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * 1000 * Math.asin(Math.sqrt(h));
}
