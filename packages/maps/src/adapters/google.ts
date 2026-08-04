import type { LatLng, MapsPort, PlaceSuggestion, RouteResult } from "../types";
import { haversineMeters } from "../types";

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
];

function apiKey() {
  return process.env.GOOGLE_MAPS_SERVER_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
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

export function createGoogleMapsAdapter(): MapsPort {
  return {
    id: "google",

    async autocomplete(query: string): Promise<PlaceSuggestion[]> {
      const local = searchLocal(query);
      const key = apiKey();
      if (!key || query.trim().length < 3) return local;

      try {
        const url = new URL("https://maps.googleapis.com/maps/api/place/autocomplete/json");
        url.searchParams.set("input", query);
        url.searchParams.set("components", "country:za");
        url.searchParams.set("location", "-34.05,18.62");
        url.searchParams.set("radius", "12000");
        url.searchParams.set("key", key);

        const res = await fetch(url.toString(), { next: { revalidate: 0 } });
        const data = await res.json();
        const predictions = (data.predictions || []).slice(0, 5) as Array<{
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

        return [...local.slice(0, 2), ...remote].slice(0, 8);
      } catch {
        return local;
      }
    },

    async placeDetails(placeId: string): Promise<PlaceSuggestion | null> {
      const local = LOCAL_PLACES.find((p) => p.id === placeId);
      if (local) return local;

      const key = apiKey();
      if (!key || !placeId.startsWith("Ch")) return null;

      const url = new URL("https://maps.googleapis.com/maps/api/place/details/json");
      url.searchParams.set("place_id", placeId);
      url.searchParams.set("fields", "geometry,formatted_address,name");
      url.searchParams.set("key", key);

      const res = await fetch(url.toString(), { next: { revalidate: 0 } });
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

    async route(origin: LatLng, destination: LatLng): Promise<RouteResult> {
      const key = apiKey();
      if (!key) return estimateRoute(origin, destination);

      const url = new URL("https://maps.googleapis.com/maps/api/directions/json");
      url.searchParams.set("origin", `${origin.lat},${origin.lng}`);
      url.searchParams.set("destination", `${destination.lat},${destination.lng}`);
      url.searchParams.set("mode", "driving");
      url.searchParams.set("key", key);

      const res = await fetch(url.toString(), { next: { revalidate: 0 } });
      const data = await res.json();
      const route = data?.routes?.[0];
      const leg = route?.legs?.[0];
      if (!leg) return estimateRoute(origin, destination);

      const encoded = route.overview_polyline?.points as string | undefined;
      return {
        distanceMeters: Number(leg.distance.value),
        durationSeconds: Number(leg.duration.value),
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
