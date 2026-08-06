/** Location Engine port — L1. Apps never call Google (or any vendor) directly. */

export type LatLng = { lat: number; lng: number };

export type LocationSurface =
  | "server"
  | "web"
  | "android_customer"
  | "ios_customer"
  | "android_driver"
  | "ios_driver";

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
  /** Convenience ETA minutes (ceil). */
  etaMinutes?: number;
};

export type AutocompleteOptions = {
  bias?: LatLng;
  radiusMeters?: number;
  sessionToken?: string;
  limit?: number;
};

/** Primary port — V1 Google, future providers implement the same contract. */
export interface LocationPort {
  readonly id: string;
  readonly provider: string;
  autocomplete(query: string, options?: AutocompleteOptions): Promise<PlaceSuggestion[]>;
  placeDetails(placeId: string): Promise<PlaceSuggestion | null>;
  reverseGeocode(point: LatLng): Promise<PlaceSuggestion | null>;
  route(origin: LatLng, destination: LatLng): Promise<RouteResult>;
  navigationUrl(destination: LatLng, origin?: LatLng | null): string;
}

/** @deprecated Prefer LocationPort — kept for A1 call sites. */
export type MapsPort = LocationPort;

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

export function etaMinutesFromSeconds(durationSeconds: number) {
  return Math.max(1, Math.ceil(durationSeconds / 60));
}
