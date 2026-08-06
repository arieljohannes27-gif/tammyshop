/**
 * Location Engine — L1
 * Single entry for places, geocode, routes. Screens never import Google SDKs.
 */

import type { LocationPort, LocationSurface } from "./types";
import { createGoogleMapsAdapter, resolveServerMapsKey } from "./adapters/google";

let cached: LocationPort | null = null;

/** Primary Location Engine (V1 = Google Maps Platform). */
export function getLocationEngine(): LocationPort {
  if (!cached) {
    cached = createGoogleMapsAdapter();
  }
  return cached;
}

/** @deprecated Use getLocationEngine() */
export function getMaps(): LocationPort {
  return getLocationEngine();
}

/**
 * Public key helpers for native shells — never returns the server key.
 * Expo apps read these via EAS secrets / app config.
 */
export function publicMapsKeyForSurface(surface: LocationSurface): string | undefined {
  switch (surface) {
    case "web":
      return (
        process.env.NEXT_PUBLIC_GOOGLE_MAPS_WEB_KEY?.trim() ||
        process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ||
        undefined
      );
    case "android_customer":
      return process.env.GOOGLE_MAPS_ANDROID_CUSTOMER_KEY?.trim() || undefined;
    case "ios_customer":
      return process.env.GOOGLE_MAPS_IOS_CUSTOMER_KEY?.trim() || undefined;
    case "android_driver":
      return process.env.GOOGLE_MAPS_ANDROID_DRIVER_KEY?.trim() || undefined;
    case "ios_driver":
      return process.env.GOOGLE_MAPS_IOS_DRIVER_KEY?.trim() || undefined;
    case "server":
      return undefined; // never expose
    default:
      return undefined;
  }
}

export function locationEngineStatus() {
  return {
    provider: "google_maps_platform",
    serverKeyConfigured: Boolean(resolveServerMapsKey()),
    surfaces: {
      web: Boolean(publicMapsKeyForSurface("web")),
      android_customer: Boolean(publicMapsKeyForSurface("android_customer")),
      ios_customer: Boolean(publicMapsKeyForSurface("ios_customer")),
      android_driver: Boolean(publicMapsKeyForSurface("android_driver")),
      ios_driver: Boolean(publicMapsKeyForSurface("ios_driver")),
    },
  };
}

export type {
  LocationPort,
  LocationSurface,
  LatLng,
  PlaceSuggestion,
  RouteResult,
  AutocompleteOptions,
  MapsPort,
} from "./types";
export { haversineMeters, etaMinutesFromSeconds } from "./types";
