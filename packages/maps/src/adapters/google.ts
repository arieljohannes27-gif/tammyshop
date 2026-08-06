import type {
  AutocompleteOptions,
  LatLng,
  LocationPort,
  PlaceSuggestion,
  RouteResult,
} from "../types";
import { etaMinutesFromSeconds, haversineMeters } from "../types";

const LOCAL_PLACES: PlaceSuggestion[] = [
  {
    id: "local-az-berman",
    label: "AZ Berman Drive",
    address: "AZ Berman Drive, Mitchells Plain",
    lat: -34.0482,
    lng: 18.6178,
    source: "local",
  },
  {
    id: "local-town-centre",
    label: "Town Centre",
    address: "Town Centre, Mitchells Plain",
    lat: -34.0505,
    lng: 18.6285,
    source: "local",
  },
  {
    id: "local-lentegeur",
    label: "Lentegeur Hospital",
    address: "Lentegeur Hospital, Mitchells Plain",
    lat: -34.0398,
    lng: 18.6352,
    source: "local",
  },
  {
    id: "local-station",
    label: "Mitchells Plain Station",
    address: "Mitchells Plain Station",
    lat: -34.0461,
    lng: 18.6269,
    source: "local",
  },
  {
    id: "local-westgate",
    label: "Westgate Mall",
    address: "Westgate Mall, Mitchells Plain",
    lat: -34.0558,
    lng: 18.6094,
    source: "local",
  },
  {
    id: "local-promenade",
    label: "Promenade Mall",
    address: "Promenade Mall, Mitchells Plain",
    lat: -34.0589,
    lng: 18.6221,
    source: "local",
  },
  {
    id: "local-rocklands",
    label: "Rocklands",
    address: "Rocklands, Mitchells Plain",
    lat: -34.0612,
    lng: 18.6415,
    source: "local",
  },
  {
    id: "local-westridge",
    label: "Westridge",
    address: "Westridge, Mitchells Plain",
    lat: -34.0435,
    lng: 18.6088,
    source: "local",
  },
  {
    id: "local-tafelsig",
    label: "Tafelsig",
    address: "Tafelsig, Mitchells Plain",
    lat: -34.0664,
    lng: 18.6512,
    source: "local",
  },
  {
    id: "local-eastridge",
    label: "Eastridge",
    address: "Eastridge, Mitchells Plain",
    lat: -34.0524,
    lng: 18.6488,
    source: "local",
  },
  {
    id: "local-athlone-stadium",
    label: "Athlone Stadium",
    address: "Athlone Stadium, Cape Town",
    lat: -33.9615,
    lng: 18.512,
    source: "local",
  },
  {
    id: "local-goldies",
    label: "Gatesville",
    address: "Gatesville, Athlone",
    lat: -33.972,
    lng: 18.518,
    source: "local",
  },
];

/** Server-only key resolution — never use NEXT_PUBLIC for Places/Directions. */
export function resolveServerMapsKey(): string | undefined {
  const key =
    process.env.GOOGLE_MAPS_SERVER_KEY?.trim() ||
    process.env.GOOGLE_MAPS_API_KEY?.trim() ||
    "";
  return key || undefined;
}

function interpolatePath(origin: LatLng, destination: LatLng, steps = 24): LatLng[] {
  const path: LatLng[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const bulge = Math.sin(t * Math.PI) * 0.002;
    path.push({
      lat: origin.lat + (destination.lat - origin.lat) * t + bulge,
      lng: origin.lng + (destination.lng - origin.lng) * t,
    });
  }
  return path;
}

function decodePolyline(encoded: string): LatLng[] {
  let index = 0;
  const len = encoded.length;
  let lat = 0;
  let lng = 0;
  const path: LatLng[] = [];

  while (index < len) {
    let result = 0;
    let shift = 0;
    let b: number;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    result = 0;
    shift = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    path.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return path;
}

function estimateRoute(origin: LatLng, destination: LatLng): RouteResult {
  const distanceMeters = Math.round(haversineMeters(origin, destination) * 1.25);
  const durationSeconds = Math.round((distanceMeters / 1000 / 25) * 3600);
  return {
    distanceMeters,
    durationSeconds,
    etaMinutes: etaMinutesFromSeconds(durationSeconds),
    source: "estimate",
    path: interpolatePath(origin, destination),
  };
}

function searchLocal(query: string, limit = 6): PlaceSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return LOCAL_PLACES.slice(0, limit);
  return LOCAL_PLACES.filter(
    (p) => p.label.toLowerCase().includes(q) || p.address.toLowerCase().includes(q),
  ).slice(0, limit);
}

/**
 * Google Maps Platform provider — V1 primary Location Provider (L1).
 * Only invoked from Location Engine / server routes.
 */
export function createGoogleMapsAdapter(): LocationPort {
  return {
    id: "google",
    provider: "google_maps_platform",

    async autocomplete(query: string, options?: AutocompleteOptions): Promise<PlaceSuggestion[]> {
      const limit = options?.limit ?? 8;
      const local = searchLocal(query, limit);
      const key = resolveServerMapsKey();
      const trimmed = query.trim();
      if (!key || trimmed.length < 2) return local;

      try {
        const bias = options?.bias || { lat: -34.05, lng: 18.62 };
        const url = new URL("https://maps.googleapis.com/maps/api/place/autocomplete/json");
        url.searchParams.set("input", trimmed);
        url.searchParams.set("components", "country:za");
        url.searchParams.set("location", `${bias.lat},${bias.lng}`);
        url.searchParams.set("radius", String(options?.radiusMeters ?? 25000));
        url.searchParams.set("key", key);
        if (options?.sessionToken) url.searchParams.set("sessiontoken", options.sessionToken);

        const res = await fetch(url.toString(), { cache: "no-store" });
        const data = await res.json();
        if (data.status && data.status !== "OK" && data.status !== "ZERO_RESULTS") {
          console.warn("[location-engine] autocomplete", data.status, data.error_message);
          return local;
        }

        const predictions = (data.predictions || []).slice(0, 6) as Array<{
          place_id: string;
          description: string;
          structured_formatting?: { main_text?: string };
        }>;

        const remote: PlaceSuggestion[] = predictions.map((p) => ({
          id: p.place_id,
          label: p.structured_formatting?.main_text || p.description,
          address: p.description,
          lat: 0,
          lng: 0,
          source: "provider",
        }));

        // Prefer Google hits; keep 1–2 local landmarks that still match
        const merged = [...remote];
        for (const p of local) {
          if (merged.length >= limit) break;
          if (!merged.some((m) => m.address === p.address)) merged.push(p);
        }
        return merged.slice(0, limit);
      } catch (e) {
        console.warn("[location-engine] autocomplete failed", e);
        return local;
      }
    },

    async placeDetails(placeId: string): Promise<PlaceSuggestion | null> {
      const local = LOCAL_PLACES.find((p) => p.id === placeId);
      if (local) return local;

      const key = resolveServerMapsKey();
      if (!key || !placeId.startsWith("Ch")) return null;

      const url = new URL("https://maps.googleapis.com/maps/api/place/details/json");
      url.searchParams.set("place_id", placeId);
      url.searchParams.set("fields", "geometry,formatted_address,name");
      url.searchParams.set("key", key);

      const res = await fetch(url.toString(), { cache: "no-store" });
      const data = await res.json();
      const result = data.result;
      if (!result?.geometry?.location) return null;

      return {
        id: placeId,
        label: result.name || result.formatted_address,
        address: result.formatted_address,
        lat: result.geometry.location.lat,
        lng: result.geometry.location.lng,
        source: "provider",
      };
    },

    async reverseGeocode(point: LatLng): Promise<PlaceSuggestion | null> {
      const key = resolveServerMapsKey();
      if (!key) {
        return {
          id: `geo-${point.lat.toFixed(5)}-${point.lng.toFixed(5)}`,
          label: "Current location",
          address: "Current location",
          lat: point.lat,
          lng: point.lng,
          source: "local",
        };
      }

      try {
        const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
        url.searchParams.set("latlng", `${point.lat},${point.lng}`);
        url.searchParams.set("key", key);
        const res = await fetch(url.toString(), { cache: "no-store" });
        const data = await res.json();
        const result = data.results?.[0];
        if (!result) {
          return {
            id: `geo-${point.lat.toFixed(5)}`,
            label: "Current location",
            address: "Current location",
            lat: point.lat,
            lng: point.lng,
            source: "local",
          };
        }
        return {
          id: result.place_id || `geo-${point.lat.toFixed(5)}`,
          label: result.address_components?.[0]?.long_name || "Current location",
          address: result.formatted_address || "Current location",
          lat: point.lat,
          lng: point.lng,
          source: "provider",
        };
      } catch {
        return {
          id: `geo-${point.lat.toFixed(5)}`,
          label: "Current location",
          address: "Current location",
          lat: point.lat,
          lng: point.lng,
          source: "local",
        };
      }
    },

    async route(origin: LatLng, destination: LatLng): Promise<RouteResult> {
      const key = resolveServerMapsKey();
      if (!key) return estimateRoute(origin, destination);

      const url = new URL("https://maps.googleapis.com/maps/api/directions/json");
      url.searchParams.set("origin", `${origin.lat},${origin.lng}`);
      url.searchParams.set("destination", `${destination.lat},${destination.lng}`);
      url.searchParams.set("mode", "driving");
      url.searchParams.set("key", key);

      const res = await fetch(url.toString(), { cache: "no-store" });
      const data = await res.json();
      const route = data?.routes?.[0];
      const leg = route?.legs?.[0];
      if (!leg) return estimateRoute(origin, destination);

      const encoded = route.overview_polyline?.points as string | undefined;
      const durationSeconds = Number(leg.duration.value);
      return {
        distanceMeters: Number(leg.distance.value),
        durationSeconds,
        etaMinutes: etaMinutesFromSeconds(durationSeconds),
        source: "provider",
        path: encoded ? decodePolyline(encoded) : interpolatePath(origin, destination),
      };
    },

    navigationUrl(destination: LatLng, origin?: LatLng | null): string {
      const dest = `${destination.lat},${destination.lng}`;
      if (origin) {
        return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${dest}`;
      }
      return `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
    },
  };
}
