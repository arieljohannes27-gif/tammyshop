/** Server-side Google Maps helpers. Falls back to haversine estimate without API key. */

const EARTH_KM = 6371;

export function haversineMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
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

export async function getRouteMetrics(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
) {
  const key = process.env.GOOGLE_MAPS_SERVER_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key) {
    const distanceMeters = Math.round(haversineMeters(origin, destination) * 1.25);
    const durationSeconds = Math.round((distanceMeters / 1000 / 25) * 3600); // ~25 km/h urban
    return { distanceMeters, durationSeconds, source: "haversine" as const };
  }

  const url = new URL("https://maps.googleapis.com/maps/api/directions/json");
  url.searchParams.set("origin", `${origin.lat},${origin.lng}`);
  url.searchParams.set("destination", `${destination.lat},${destination.lng}`);
  url.searchParams.set("mode", "driving");
  url.searchParams.set("key", key);

  const res = await fetch(url.toString(), { next: { revalidate: 0 } });
  const data = await res.json();
  const leg = data?.routes?.[0]?.legs?.[0];
  if (!leg) {
    const distanceMeters = Math.round(haversineMeters(origin, destination) * 1.25);
    const durationSeconds = Math.round((distanceMeters / 1000 / 25) * 3600);
    return { distanceMeters, durationSeconds, source: "haversine" as const };
  }
  return {
    distanceMeters: Number(leg.distance.value),
    durationSeconds: Number(leg.duration.value),
    source: "google" as const,
  };
}
