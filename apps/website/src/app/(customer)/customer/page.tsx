"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Input, Label, PageHeader, Skeleton } from "@/components/ui";
import { PlaceField, type SelectedPlace } from "@/components/cab/PlaceField";
import { RideMap } from "@/components/cab/RideMap";
import { formatCurrency } from "@/lib/utils";

type Community = {
  id: string;
  name: string;
  slug: string;
  claimLabel?: string | null;
  isPilot?: boolean;
  centerLat: number;
  centerLng: number;
};
type Favourite = { id: string; label: string; address: string; lat: number; lng: number };

function defaultPlacesFor(c: Community): { pickup: SelectedPlace; dropoff: SelectedPlace } {
  if (c.slug === "athlone") {
    return {
      pickup: {
        id: "local-athlone-stadium",
        label: "Athlone Stadium",
        address: "Athlone Stadium, Cape Town",
        lat: -33.9615,
        lng: 18.512,
      },
      dropoff: {
        id: "local-goldies",
        label: "Gatesville",
        address: "Gatesville, Athlone",
        lat: -33.972,
        lng: 18.518,
      },
    };
  }
  return {
    pickup: {
      id: "local-az-berman",
      label: "AZ Berman Drive",
      address: "AZ Berman Drive, Mitchells Plain",
      lat: -34.0482,
      lng: 18.6178,
    },
    dropoff: {
      id: "local-town-centre",
      label: "Town Centre",
      address: "Town Centre, Mitchells Plain",
      lat: -34.0505,
      lng: 18.6285,
    },
  };
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function CustomerBookPage() {
  const router = useRouter();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [community, setCommunity] = useState<Community | null>(null);
  const [upcomingLabel, setUpcomingLabel] = useState<string | null>(null);
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const defaults = defaultPlacesFor({
    id: "",
    name: "Mitchells Plain",
    slug: "mitchells-plain",
    centerLat: -34.05,
    centerLng: 18.62,
  });
  const [pickup, setPickup] = useState<SelectedPlace | null>(defaults.pickup);
  const [dropoff, setDropoff] = useState<SelectedPlace | null>(defaults.dropoff);
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD">("CASH");
  const [promoCode, setPromoCode] = useState("");
  const [bookForOther, setBookForOther] = useState(false);
  const [passengerName, setPassengerName] = useState("");
  const [passengerIsChild, setPassengerIsChild] = useState(false);
  const [parentBookingEnabled, setParentBookingEnabled] = useState(false);
  const [quote, setQuote] = useState<{
    estimatedFareCents: number;
    distanceMeters: number;
    durationSeconds: number;
    path?: { lat: number; lng: number }[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const hello = useMemo(() => greeting(), []);

  useEffect(() => {
    fetch("/api/v1/communities")
      .then((r) => r.json())
      .then((d) => {
        const list: Community[] = d.communities || [];
        setCommunities(list);
        const preferred =
          list.find((c) => c.slug === "mitchells-plain") ||
          list.find((c) => !c.isPilot) ||
          list[0] ||
          null;
        setCommunity(preferred);
        if (preferred) {
          const places = defaultPlacesFor(preferred);
          setPickup(places.pickup);
          setDropoff(places.dropoff);
        }
        const next = d.upcoming?.[0];
        setUpcomingLabel(next ? `${next.name} (${next.claimLabel || next.launchStatus})` : null);
      });
    fetch("/api/v1/customer/favourites")
      .then((r) => r.json())
      .then((d) => setFavourites(d.favourites || []))
      .catch(() => undefined);
    fetch("/api/v1/flags")
      .then((r) => r.json())
      .then((d) => setParentBookingEnabled(Boolean(d.features?.PARENT_BOOKING)))
      .catch(() => undefined);
  }, []);

  function selectCommunity(c: Community) {
    setCommunity(c);
    const places = defaultPlacesFor(c);
    setPickup(places.pickup);
    setDropoff(places.dropoff);
    setQuote(null);
  }

  function applyFavourite(fav: Favourite, target: "pickup" | "dropoff") {
    const place: SelectedPlace = {
      id: fav.id,
      label: fav.label,
      address: fav.address,
      lat: fav.lat,
      lng: fav.lng,
    };
    if (target === "pickup") setPickup(place);
    else setDropoff(place);
    setQuote(null);
  }

  function onPickupChange(place: SelectedPlace | null) {
    setPickup(place);
    setQuote(null);
  }

  function onDropoffChange(place: SelectedPlace | null) {
    setDropoff(place);
    setQuote(null);
  }

  async function useCurrentLocation() {
    if (!navigator.geolocation) {
      setError("Location not available on this device");
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPickup({
          id: "current-location",
          label: "Current location",
          address: "Current location",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setQuote(null);
        setLoading(false);
      },
      () => {
        setError("Could not get your location");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function getQuote() {
    if (!community || !pickup || !dropoff) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/pricing/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          communityId: community.id,
          pickup: { lat: pickup.lat, lng: pickup.lng, address: pickup.address },
          dropoff: { lat: dropoff.lat, lng: dropoff.lng, address: dropoff.address },
          promoCode: promoCode || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Quote failed");
      setQuote(data.quote);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function requestRide() {
    if (!community || !quote || !pickup || !dropoff) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/trips/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          communityId: community.id,
          paymentMethod,
          pickup: { lat: pickup.lat, lng: pickup.lng, address: pickup.address },
          dropoff: { lat: dropoff.lat, lng: dropoff.lng, address: dropoff.address },
          promoCode: promoCode || undefined,
          bookedForOther: bookForOther || undefined,
          passengerName: bookForOther ? passengerName.trim() : undefined,
          passengerIsChild: bookForOther ? passengerIsChild : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      if (typeof data.offers === "number" && data.offers === 0) {
        // Still navigate — Y1A refresh will claim when a driver goes online
        sessionStorage.setItem(`mc-trip-no-offers-${data.trip.id}`, "1");
      }
      router.push(`/customer/trips/${data.trip.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
      setLoading(false);
    }
  }

  if (!community) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-text-secondary">{hello}</p>
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Where are you headed today?
        </h2>
        {communities.length > 1 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {communities.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCommunity(c)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  community?.id === c.id
                    ? "bg-mustard text-ink"
                    : "bg-silver text-text-secondary hover:text-ink"
                }`}
              >
                {c.name}
                {c.isPilot ? " · pilot" : ""}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-sm text-text-secondary">
            {community?.claimLabel || community?.name}
          </p>
        )}
        {upcomingLabel ? (
          <p className="mt-2 text-xs text-text-muted">Next area on the ladder: {upcomingLabel}</p>
        ) : null}
      </div>

      <RideMap pickup={pickup} dropoff={dropoff} path={quote?.path} height={240} />

      <Card elevated className="space-y-4 p-6">
        <div className="flex items-center justify-between gap-2">
          <PlaceField label="Pickup" value={pickup} onChange={onPickupChange} placeholder="Search Mitchells Plain…" />
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={useCurrentLocation} disabled={loading}>
          Use current location
        </Button>

        <PlaceField label="Destination" value={dropoff} onChange={onDropoffChange} placeholder="Where to?" />

        {favourites.length ? (
          <div>
            <p className="text-xs font-medium text-text-muted">Saved places</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {favourites.slice(0, 6).map((fav) => (
                <div key={fav.id} className="flex gap-1">
                  <button
                    type="button"
                    className="rounded-full bg-silver px-3 py-1.5 text-xs font-medium text-ink"
                    onClick={() => applyFavourite(fav, "pickup")}
                  >
                    Pickup: {fav.label}
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-text-secondary"
                    onClick={() => applyFavourite(fav, "dropoff")}
                  >
                    To: {fav.label}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div>
          <Label>Promo code</Label>
          <Input
            className="mt-1"
            value={promoCode}
            onChange={(e) => {
              setPromoCode(e.target.value);
              setQuote(null);
            }}
            placeholder="PLAIN10"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(["CASH", "CARD"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setPaymentMethod(m)}
              className={`rounded-[16px] border px-3 py-3 text-sm font-medium transition ${
                paymentMethod === m
                  ? "border-mustard bg-mustard/30 text-ink"
                  : "border-border text-text-secondary hover:bg-silver"
              }`}
            >
              {m === "CASH" ? "Cash" : "Card"}
            </button>
          ))}
        </div>

        {parentBookingEnabled ? (
          <div className="space-y-3 rounded-[18px] border border-border p-4">
            <label className="flex items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={bookForOther}
                onChange={(e) => setBookForOther(e.target.checked)}
              />
              Book for someone else (SafeJourney™)
            </label>
            {bookForOther ? (
              <>
                <div>
                  <Label>Passenger name</Label>
                  <Input
                    className="mt-1"
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    placeholder="Who is riding?"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-text-secondary">
                  <input
                    type="checkbox"
                    checked={passengerIsChild}
                    onChange={(e) => setPassengerIsChild(e.target.checked)}
                  />
                  Passenger is a child
                </label>
                <p className="text-xs text-text-muted">
                  Trusted contacts get driver details and live track updates when the ride is assigned.
                </p>
              </>
            ) : null}
          </div>
        ) : null}

        {quote ? (
          <div className="rounded-[18px] bg-silver p-4">
            <p className="font-display text-2xl font-bold tabular text-ink">
              {formatCurrency(quote.estimatedFareCents)}
            </p>
            <p className="text-sm text-text-secondary">
              {(quote.distanceMeters / 1000).toFixed(1)} km · about {Math.round(quote.durationSeconds / 60)} min
            </p>
          </div>
        ) : null}

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        <div className="flex flex-col gap-2">
          <Button size="lg" className="w-full" onClick={getQuote} disabled={loading || !pickup || !dropoff}>
            See fare
          </Button>
          <Button
            size="lg"
            className="w-full"
            variant="secondary"
            onClick={requestRide}
            disabled={loading || !quote}
          >
            Confirm ride
          </Button>
        </div>
      </Card>
    </div>
  );
}
