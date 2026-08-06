"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Navigation } from "lucide-react";
import { Button, Card, Skeleton } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";
import { getNavigationUrl } from "@/lib/maps";
import { paymentMethodLabel } from "@/lib/payment-labels";
import { driverStatusCopy } from "@/lib/trip-copy";

function statusLabel(status: string, rejectionReason?: string | null) {
  switch (status) {
    case "APPROVED":
      return { title: "Ready to drive", detail: null as string | null };
    case "PENDING":
      return {
        title: "Waiting for approval",
        detail: "Upload your required documents, then wait for admin review.",
      };
    case "REJECTED":
      return {
        title: "Application needs changes",
        detail: rejectionReason || "Update your documents and resubmit.",
      };
    case "SUSPENDED":
      return { title: "Account suspended", detail: "Contact support for help." };
    default:
      return { title: status, detail: null };
  }
}

export default function DriverHomePage() {
  const [driver, setDriver] = useState<any>(null);
  const [offers, setOffers] = useState<any[]>([]);
  const [activeTrip, setActiveTrip] = useState<any>(null);
  const [hasVehicle, setHasVehicle] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [, setTick] = useState(0);
  const knownOfferIds = useRef<Set<string>>(new Set());

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/driver/offers");
      const data = await res.json();
      if (!res.ok) {
        setLoadError(data.error || "Could not load your drive home");
        return;
      }
      setLoadError(null);
      setDriver(data.driver);
      setOffers(data.offers || []);
      setActiveTrip(data.activeTrip || null);
      setHasVehicle(data.hasVehicle !== false);
    } catch {
      setLoadError("Could not reach the server. Check your connection.");
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [load]);

  // Y1A — beep once when a new offer id appears
  useEffect(() => {
    const fresh = offers.filter((o) => !knownOfferIds.current.has(o.id));
    for (const o of offers) knownOfferIds.current.add(o.id);
    if (!fresh.length) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.value = 0.05;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch {
      /* ignore */
    }
  }, [offers]);

  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) return;
    const watch = navigator.geolocation.watchPosition((pos) => {
      fetch("/api/v1/driver/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      });
    });
    return () => navigator.geolocation.clearWatch(watch);
  }, []);

  async function toggleOnline() {
    setError(null);
    const online = !driver?.isOnline;
    const body: any = { online };
    if (navigator.geolocation) {
      await new Promise<void>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            body.lat = pos.coords.latitude;
            body.lng = pos.coords.longitude;
            resolve();
          },
          () => resolve(),
        );
      });
    }
    if (body.lat == null) {
      body.lat = -34.048;
      body.lng = 18.62;
    }
    const res = await fetch("/api/v1/driver/online", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setDriver(data.driver);
  }

  async function accept(offerId: string) {
    setError(null);
    const res = await fetch(`/api/v1/driver/offers/${offerId}/accept`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      const map: Record<string, string> = {
        NO_VEHICLE: "Add your vehicle under Documents before accepting rides.",
        ALREADY_ON_TRIP: "Finish your current trip first.",
        OFFER_EXPIRED: "This request expired. Wait for the next one.",
      };
      setError(map[data.error] || data.error);
      load();
      return;
    }
    window.location.href = `/driver/trips/${data.trip.id}`;
  }

  async function decline(offerId: string) {
    setError(null);
    const res = await fetch(`/api/v1/driver/offers/${offerId}/decline`, { method: "POST" });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Could not decline");
      return;
    }
    load();
  }

  if (loadError && !driver) {
    return (
      <Card className="space-y-3 p-6">
        <p className="font-display text-lg font-semibold text-ink">Drive home unavailable</p>
        <p className="text-sm text-danger">{loadError}</p>
        <p className="text-sm text-text-secondary">
          Log in with a driver account (demo: driver@mitchellscab.co.za), then refresh.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void load()}>Try again</Button>
          <Link href="/login">
            <Button variant="secondary">Log in</Button>
          </Link>
        </div>
      </Card>
    );
  }

  if (!driver) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  const label = statusLabel(driver.status, driver.rejectionReason);

  return (
    <div className="space-y-5">
      <Link
        href="/driver/settings"
        className="block rounded-[22px] border border-border/60 bg-paper p-4 shadow-sm transition hover:border-mustard/50"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink">
            {driver.user?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={driver.user.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="font-display text-sm font-bold text-mustard">
                {(driver.user?.fullName || "D")
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p: string) => p[0])
                  .join("")
                  .toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display font-semibold text-ink">
              {driver.user?.fullName || "Your profile"}
            </p>
            <p className="text-xs text-text-secondary">
              {label.title}
              {typeof driver.ratingAvg === "number" ? ` · ★ ${Number(driver.ratingAvg).toFixed(1)}` : ""}
              {" · "}
              Edit photo, bio & vehicle →
            </p>
          </div>
        </div>
      </Link>

      {activeTrip ? (
        <Card
          elevated
          className={`p-5 ${
            ["COMPLETED", "FAILED_PAYMENT"].includes(activeTrip.status)
              ? "border-mustard bg-mustard/25 shadow-[0_8px_30px_rgba(255,199,44,0.25)]"
              : "border-mustard/40 bg-mustard/15"
          }`}
        >
          <p className="text-sm font-medium text-ink">
            {["COMPLETED", "FAILED_PAYMENT"].includes(activeTrip.status)
              ? "Finish payment to free your next ride"
              : "Active trip"}
          </p>
          <p className="mt-1 font-display text-lg font-bold text-ink">{activeTrip.dropoffAddress}</p>
          <p className="text-sm text-text-secondary">
            {driverStatusCopy(activeTrip.status, activeTrip.paymentMethod).title}
          </p>
          <Link href={`/driver/trips/${activeTrip.id}`} className="mt-4 block">
            <Button className="w-full" size="lg">
              {["COMPLETED", "FAILED_PAYMENT"].includes(activeTrip.status)
                ? "Confirm payment →"
                : "Continue trip"}
            </Button>
          </Link>
        </Card>
      ) : null}

      <Card elevated className="p-6">
        <p className="text-sm text-text-secondary">{label.title}</p>
        <h2 className="mt-1 font-display text-2xl font-bold text-ink">
          {driver.isOnline ? "You’re online" : "You’re offline"}
        </h2>
        <p className="mt-2 text-sm text-text-secondary">
          {label.detail ||
            (driver.isOnline
              ? "Nearby requests appear below. Scan, accept or decline."
              : "Go online when you’re ready to accept rides.")}
        </p>
        {!hasVehicle && driver.status === "APPROVED" ? (
          <p className="mt-2 text-sm text-warning">
            Add a vehicle on Documents before you can accept rides.{" "}
            <Link href="/driver/documents" className="mc-link">
              Add vehicle
            </Link>
          </p>
        ) : null}
        {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
        <Button
          className="mt-5 w-full"
          size="lg"
          onClick={toggleOnline}
          disabled={driver.status !== "APPROVED"}
          variant={driver.isOnline ? "secondary" : "primary"}
        >
          {driver.isOnline ? "Go offline" : "Go online"}
        </Button>
        {driver.status !== "APPROVED" ? (
          <p className="mt-3 text-sm text-warning">
            <Link href="/driver/documents" className="mc-link">
              Continue document setup →
            </Link>
          </p>
        ) : null}
      </Card>

      <div className="space-y-3">
        <h3 className="font-display text-lg font-semibold text-ink">Incoming requests</h3>
        {offers.map((o) => {
          const secondsLeft = Math.max(
            0,
            Math.round((new Date(o.expiresAt).getTime() - Date.now()) / 1000),
          );
          const gmaps = getNavigationUrl({
            lat: o.tripRequest.pickupLat,
            lng: o.tripRequest.pickupLng,
          });
          const waze = `https://waze.com/ul?ll=${o.tripRequest.pickupLat}%2C${o.tripRequest.pickupLng}&navigate=yes`;
          return (
            <Card key={o.id} elevated className="border-mustard/60 bg-mustard/15 p-5 ring-2 ring-mustard/40">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold text-ink">{o.tripRequest.dropoffAddress}</p>
                  <p className="mt-1 text-sm text-text-secondary">From {o.tripRequest.pickupAddress}</p>
                </div>
                <div className="rounded-[14px] bg-mustard/35 px-3 py-2 text-center">
                  <p className="font-display text-xl font-bold tabular text-ink">{secondsLeft}s</p>
                  <p className="text-[10px] text-text-secondary">left</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-[16px] bg-silver p-3 text-sm">
                <div>
                  <p className="text-text-muted">You keep (90%)</p>
                  <p className="font-display text-lg font-bold tabular text-ink">
                    {formatCurrency(o.youEarnCents)}
                  </p>
                </div>
                <div>
                  <p className="text-text-muted">Fare</p>
                  <p className="font-display text-lg font-bold tabular text-ink">
                    {formatCurrency(o.fareCents)}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-xs text-text-muted">
                Platform 10%: {formatCurrency(o.platformCents)}
                {o.pickupMeters != null ? ` · ~${(o.pickupMeters / 1000).toFixed(1)} km to pickup` : ""}
                {o.tripRequest.paymentMethod
                  ? ` · ${paymentMethodLabel(o.tripRequest.paymentMethod)}`
                  : ""}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={gmaps} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="secondary">
                    <Navigation className="h-4 w-4" /> Maps
                  </Button>
                </a>
                <a href={waze} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="secondary">
                    Waze
                  </Button>
                </a>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button variant="secondary" size="lg" onClick={() => decline(o.id)} disabled={secondsLeft <= 0}>
                  Decline
                </Button>
                <Button size="lg" onClick={() => accept(o.id)} disabled={secondsLeft <= 0 || !!activeTrip}>
                  Accept
                </Button>
              </div>
            </Card>
          );
        })}
        {!offers.length ? (
          <Card className="space-y-2 p-6 text-center">
            <p className="font-display text-base font-semibold text-ink">
              {activeTrip
                ? "On a trip"
                : driver.isOnline
                  ? "Waiting for a rider"
                  : "You’re offline"}
            </p>
            <p className="text-sm text-text-secondary">
              {activeTrip
                ? "Finish your active trip before new requests."
                : driver.isOnline
                  ? "No one has booked near you yet. When a rider confirms a trip that matches your car, it pops up here with Accept / Decline."
                  : "Tap Go online above — then requests from nearby riders show in this list."}
            </p>
            {driver.isOnline && !activeTrip ? (
              <p className="text-xs text-text-muted">
                Tip: open the rider app on another phone/tab, book a ride in Mitchells Plain, and watch this screen.
              </p>
            ) : null}
          </Card>
        ) : null}
      </div>

      <Link href="/driver/earnings" className="mc-link block text-sm">
        View earnings →
      </Link>
    </div>
  );
}
