/** @deprecated Prefer `@mitchellscab/maps` (A3). */

import { getMaps, haversineMeters, type LatLng } from "@mitchellscab/maps";

export type { LatLng };
export { haversineMeters };

export async function getRouteMetrics(origin: LatLng, destination: LatLng) {
  const result = await getMaps().route(origin, destination);
  return {
    distanceMeters: result.distanceMeters,
    durationSeconds: result.durationSeconds,
    source: result.source === "provider" ? ("google" as const) : ("haversine" as const),
    path: result.path,
  };
}

export function getNavigationUrl(destination: LatLng, origin?: LatLng | null) {
  return getMaps().navigationUrl(destination, origin);
}
