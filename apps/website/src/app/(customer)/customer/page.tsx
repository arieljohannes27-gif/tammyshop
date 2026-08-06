"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Input, Label, Skeleton } from "@/components/ui";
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

type Favourite = {
  id: string;
  label: string;
  kind?: string;
  address: string;
  lat: number;
  lng: number;
};

type Recent = {
  id: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
};

type RideClassId = "HATCHBACK" | "SEDAN" | "SEVEN_SEATER" | "LUXURY";

type RideClassOption = {
  id: RideClassId;
  label: string;
  shortLabel: string;
  description: string;
  seats: number;
};

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function firstName(full?: string | null) {
  if (!full?.trim()) return null;
  return full.trim().split(/\s+/)[0];
}

function toPlace(p: { id: string; label: string; address: string; lat: number; lng: number }): SelectedPlace {
  return { id: p.id, label: p.label, address: p.address, lat: p.lat, lng: p.lng };
}

/**
 * L1 — Premium book CX: greeting · Home/Work/School · Places autocomplete ·
 * auto route / ETA / fare via Location Engine.
 */
export default function CustomerBookPage() {
  const router = useRouter();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [community, setCommunity] = useState<Community | null>(null);
  const [upcomingLabel, setUpcomingLabel] = useState<string | null>(null);
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [recents, setRecents] = useState<Recent[]>([]);
  const [userName, setUserName] = useState<string | null>(null);
  const [pickup, setPickup] = useState<SelectedPlace | null>(null);
  const [dropoff, setDropoff] = useState<SelectedPlace | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD">("CASH");
  const [promoCode, setPromoCode] = useState("");
  const [bookForOther, setBookForOther] = useState(false);
  const [passengerName, setPassengerName] = useState("");
  const [passengerIsChild, setPassengerIsChild] = useState(false);
  const [parentBookingEnabled, setParentBookingEnabled] = useState(false);
  const [rideClasses, setRideClasses] = useState<RideClassOption[]>([]);
  const [rideClass, setRideClass] = useState<RideClassId>("SEDAN");
  const [quote, setQuote] = useState<{
    estimatedFareCents: number;
    distanceMeters: number;
    durationSeconds: number;
    path?: { lat: number; lng: number }[];
    rideClass?: RideClassId;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [quoting, setQuoting] = useState(false);
  const hello = useMemo(() => greeting(), []);
  const name = firstName(userName);

  const home = favourites.find((f) => f.kind === "HOME" || f.label.toLowerCase() === "home");
  const work = favourites.find((f) => f.kind === "WORK" || f.label.toLowerCase() === "work");
  const school = favourites.find((f) => f.kind === "SCHOOL" || f.label.toLowerCase() === "school");

  const shortcuts: SelectedPlace[] = useMemo(() => {
    const out: SelectedPlace[] = [];
    for (const r of recents.slice(0, 5)) out.push(toPlace(r));
    for (const f of favourites.slice(0, 4)) {
      if (!out.some((p) => p.address === f.address)) out.push(toPlace(f));
    }
    return out;
  }, [recents, favourites]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUserName(d.user?.fullName || null))
      .catch(() => undefined);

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
        const next = d.upcoming?.[0];
        setUpcomingLabel(next ? `${next.name} (${next.claimLabel || next.launchStatus})` : null);
      });

    fetch("/api/v1/customer/favourites")
      .then((r) => r.json())
      .then((d) => setFavourites(d.favourites || []))
      .catch(() => undefined);

    fetch("/api/v1/customer/recents")
      .then((r) => r.json())
      .then((d) => setRecents(d.recents || []))
      .catch(() => undefined);

    fetch("/api/v1/flags")
      .then((r) => r.json())
      .then((d) => setParentBookingEnabled(Boolean(d.features?.PARENT_BOOKING)))
      .catch(() => undefined);

    fetch("/api/v1/ride-classes")
      .then((r) => r.json())
      .then((d) => {
        const list: RideClassOption[] = d.rideClasses || [];
        setRideClasses(list);
        if (list.length && !list.some((c) => c.id === "SEDAN")) {
          setRideClass(list[0]!.id);
        }
      })
      .catch(() => undefined);
  }, []);

  const recordRecent = useCallback(async (place: SelectedPlace) => {
    try {
      await fetch("/api/v1/customer/recents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: place.label,
          address: place.address,
          lat: place.lat,
          lng: place.lng,
        }),
      });
    } catch {
      /* non-blocking */
    }
  }, []);

  const getQuote = useCallback(
    async (from: SelectedPlace, to: SelectedPlace) => {
      if (!community) return;
      setQuoting(true);
      setError(null);
      try {
        const res = await fetch("/api/v1/pricing/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            communityId: community.id,
            pickup: { lat: from.lat, lng: from.lng, address: from.address },
            dropoff: { lat: to.lat, lng: to.lng, address: to.address },
            promoCode: promoCode || undefined,
            rideClass,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Quote failed");
        setQuote(data.quote);
        void recordRecent(from);
        void recordRecent(to);
      } catch (e) {
        setQuote(null);
        setError(e instanceof Error ? e.message : "Failed");
      } finally {
        setQuoting(false);
      }
    },
    [community, promoCode, rideClass, recordRecent],
  );

  // Auto route preview + fare when both ends set (or class / promo changes)
  useEffect(() => {
    if (!pickup || !dropoff || !community) return;
    const t = setTimeout(() => {
      void getQuote(pickup, dropoff);
    }, 280);
    return () => clearTimeout(t);
  }, [pickup, dropoff, community, promoCode, rideClass, getQuote]);

  function selectCommunity(c: Community) {
    setCommunity(c);
    setQuote(null);
  }

  function applySaved(fav: Favourite | undefined) {
    if (!fav) {
      setError(`Save this place under Places first (label it Home, Work, or School).`);
      return;
    }
    setDropoff(toPlace(fav));
    setError(null);
  }

  async function useCurrentLocation() {
    if (!navigator.geolocation) {
      setError("Location not available on this device");
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch("/api/v1/places/autocomplete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            }),
          });
          const data = await res.json();
          if (data.place) {
            setPickup(data.place);
          } else {
            setPickup({
              id: "current-location",
              label: "Current location",
              address: "Current location",
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            });
          }
        } catch {
          setPickup({
            id: "current-location",
            label: "Current location",
            address: "Current location",
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError("Could not get your location — check browser permissions");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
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
          rideClass,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      if (typeof data.offers === "number" && data.offers === 0) {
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

  const etaMin = quote ? Math.max(1, Math.round(quote.durationSeconds / 60)) : null;
  const bias = { lat: community.centerLat, lng: community.centerLng };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-text-secondary">
          {hello}
          {name ? `, ${name}` : ""}
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Where are we taking you today?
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

      <RideMap
        pickup={pickup}
        dropoff={dropoff}
        path={quote?.path}
        height={260}
        className="rounded-[24px]"
      />

      <Card elevated className="space-y-4 p-5 sm:p-6">
        {/* Quick destinations */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { key: "home", emoji: "Home", fav: home, missing: !home },
            { key: "work", emoji: "Work", fav: work, missing: !work },
            { key: "school", emoji: "School", fav: school, missing: !school },
          ].map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => applySaved(chip.fav)}
              className={`rounded-2xl px-2 py-3 text-center text-sm font-semibold transition ${
                chip.missing
                  ? "border border-dashed border-border bg-silver/40 text-text-muted"
                  : "bg-silver text-ink hover:bg-mustard/40"
              }`}
            >
              {chip.emoji}
            </button>
          ))}
        </div>
        <p className="text-center text-[11px] text-text-muted">
          Set Home, Work & School in{" "}
          <a href="/customer/favourites" className="mc-link">
            Places
          </a>
        </p>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <Label>Pickup</Label>
            <button
              type="button"
              className="text-xs font-semibold text-map-blue"
              onClick={useCurrentLocation}
              disabled={loading}
            >
              Current location
            </button>
          </div>
          <PlaceField
            value={pickup}
            onChange={setPickup}
            placeholder="Pickup address…"
            bias={bias}
            shortcuts={shortcuts}
          />
        </div>

        <div>
          <Label>Destination</Label>
          <div className="mt-1">
            <PlaceField
              value={dropoff}
              onChange={setDropoff}
              placeholder="Search destination…"
              bias={bias}
              shortcuts={shortcuts}
              autoFocus
            />
          </div>
        </div>

        {rideClasses.length > 0 ? (
          <div>
            <Label>Vehicle</Label>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {rideClasses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setRideClass(c.id)}
                  className={`rounded-[16px] border px-3 py-3 text-left transition ${
                    rideClass === c.id
                      ? "border-mustard bg-mustard/30 text-ink"
                      : "border-border text-text-secondary hover:bg-silver"
                  }`}
                >
                  <span className="block text-sm font-semibold text-ink">{c.label}</span>
                  <span className="mt-0.5 block text-xs text-text-muted">{c.description}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div>
          <Label>Promo code</Label>
          <Input
            className="mt-1"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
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
              </>
            ) : null}
          </div>
        ) : null}

        {quoting ? (
          <p className="text-sm text-text-muted">Getting route & fare…</p>
        ) : null}

        {quote ? (
          <div className="rounded-[18px] bg-silver p-4">
            <p className="font-display text-2xl font-bold tabular text-ink">
              {formatCurrency(quote.estimatedFareCents)}
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              {(quote.distanceMeters / 1000).toFixed(1)} km · ~{etaMin} min ETA
            </p>
            <p className="mt-1 text-xs text-text-muted">Route preview on the map · fare before you confirm</p>
          </div>
        ) : null}

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        <Button
          size="lg"
          className="w-full"
          onClick={requestRide}
          disabled={loading || !quote || quoting}
        >
          {loading ? "Requesting…" : "Confirm ride"}
        </Button>
      </Card>
    </div>
  );
}
