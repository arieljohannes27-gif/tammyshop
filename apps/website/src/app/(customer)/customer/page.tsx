"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { Button, Input, Label, Skeleton } from "@/components/ui";
import { Money, StatusChip } from "@/components/ds";
import { PlaceField, type SelectedPlace } from "@/components/cab/PlaceField";
import { RideMap } from "@/components/cab/RideMap";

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
 * DS2 — Customer book spine.
 * Map-forward · one primary CTA · progressive disclosure for advanced options.
 */
export default function CustomerBookPage() {
  const router = useRouter();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [community, setCommunity] = useState<Community | null>(null);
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
  const [moreOpen, setMoreOpen] = useState(false);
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

  useEffect(() => {
    if (!pickup || !dropoff || !community) return;
    const t = setTimeout(() => {
      void getQuote(pickup, dropoff);
    }, 280);
    return () => clearTimeout(t);
  }, [pickup, dropoff, community, promoCode, rideClass, getQuote]);

  function applySaved(fav: Favourite | undefined) {
    if (!fav) {
      setError("Save this place under Places first (Home, Work, or School).");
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
        <Skeleton className="h-[52vh] w-full" />
      </div>
    );
  }

  const etaMin = quote ? Math.max(1, Math.round(quote.durationSeconds / 60)) : null;
  const bias = { lat: community.centerLat, lng: community.centerLng };
  const canBook = Boolean(quote) && !quoting && !loading;

  return (
    <div className="-mx-4 flex min-h-[calc(100dvh-8rem)] flex-col sm:-mx-0">
      {/* Map is the product */}
      <div className="relative min-h-[42vh] flex-1 overflow-hidden sm:min-h-[48vh] sm:rounded-[24px]">
        <RideMap
          pickup={pickup}
          dropoff={dropoff}
          path={quote?.path}
          height={420}
          className="h-full min-h-[42vh] rounded-none sm:min-h-[48vh] sm:rounded-[24px]"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-paper/90 to-transparent px-4 pb-10 pt-3 sm:px-5 sm:pt-4">
          <p className="pointer-events-auto text-sm text-text-secondary">
            {hello}
            {name ? `, ${name}` : ""}
          </p>
          <h1 className="pointer-events-auto mt-0.5 font-display text-2xl font-semibold tracking-tight text-ink">
            Where to?
          </h1>
        </div>
      </div>

      {/* Bottom sheet — one job */}
      <div className="relative z-10 -mt-6 rounded-t-[28px] bg-paper px-4 pb-6 pt-5 shadow-[0_-12px_40px_rgba(17,17,17,0.08)] sm:mt-4 sm:rounded-[22px] sm:shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border sm:hidden" />

        {communities.length > 1 ? (
          <div className="mb-3 flex flex-wrap gap-2">
            {communities.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCommunity(c);
                  setQuote(null);
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  community?.id === c.id ? "bg-mustard text-ink" : "bg-silver text-text-secondary"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        ) : (
          <StatusChip tone="neutral" className="mb-3">
            {community.claimLabel || community.name}
          </StatusChip>
        )}

        <div className="mb-3 grid grid-cols-3 gap-2">
          {[
            { key: "home", label: "Home", fav: home },
            { key: "work", label: "Work", fav: work },
            { key: "school", label: "School", fav: school },
          ].map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => applySaved(chip.fav)}
              className={`rounded-[16px] py-3 text-center text-sm font-medium transition active:scale-[0.98] ${
                chip.fav ? "bg-silver text-ink hover:bg-mustard/35" : "border border-dashed border-border text-text-muted"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <Label>Pickup</Label>
              <button
                type="button"
                className="text-xs font-medium text-ink underline-offset-2 hover:underline"
                onClick={useCurrentLocation}
                disabled={loading}
              >
                Use current location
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
                placeholder="Where are you going?"
                bias={bias}
                shortcuts={shortcuts}
                autoFocus
              />
            </div>
          </div>
        </div>

        {rideClasses.length > 1 ? (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {rideClasses.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setRideClass(c.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                  rideClass === c.id ? "bg-ink text-paper" : "bg-silver text-text-secondary"
                }`}
              >
                {c.shortLabel || c.label}
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-4 grid grid-cols-2 gap-2">
          {(["CASH", "CARD"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setPaymentMethod(m)}
              className={`rounded-[16px] border px-3 py-3 text-sm font-medium transition ${
                paymentMethod === m
                  ? "border-mustard bg-mustard/25 text-ink"
                  : "border-border text-text-secondary"
              }`}
            >
              {m === "CASH" ? "Cash" : "Card"}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          className="mt-3 flex w-full items-center justify-center gap-1 text-sm text-text-secondary"
        >
          More options
          <ChevronDown className={`h-4 w-4 transition ${moreOpen ? "rotate-180" : ""}`} />
        </button>

        {moreOpen ? (
          <div className="mt-3 space-y-3 border-t border-border pt-3">
            <div>
              <Label>Promo code</Label>
              <Input
                className="mt-1"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Optional"
              />
            </div>
            {parentBookingEnabled ? (
              <div className="space-y-3 rounded-[18px] bg-silver/80 p-4">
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
                    <Input
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      placeholder="Passenger name"
                    />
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
          </div>
        ) : null}

        {quoting ? <p className="mt-3 text-sm text-text-muted">Getting fare…</p> : null}

        {quote ? (
          <div className="mt-4 flex items-end justify-between gap-3 rounded-[18px] bg-silver px-4 py-4">
            <div>
              <p className="text-xs font-medium text-text-secondary">Estimated fare</p>
              <Money cents={quote.estimatedFareCents} size="lg" />
            </div>
            <p className="pb-1 text-sm text-text-secondary">
              {(quote.distanceMeters / 1000).toFixed(1)} km · ~{etaMin} min
            </p>
          </div>
        ) : null}

        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}

        <Button size="lg" className="mt-4 w-full" onClick={requestRide} disabled={!canBook}>
          {loading ? "Requesting…" : quote ? "Confirm ride" : "Enter destination"}
        </Button>
      </div>
    </div>
  );
}
