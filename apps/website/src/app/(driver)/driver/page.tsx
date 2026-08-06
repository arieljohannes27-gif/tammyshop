"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Card, Skeleton } from "@/components/ui";
import {
  KpiStat,
  KpiStrip,
  Money,
  OnlineToggle,
  RequestCard,
  StatusChip,
} from "@/components/ds";
import { getNavigationUrl } from "@/lib/maps";
import { paymentMethodLabel } from "@/lib/payment-labels";
import { driverStatusCopy } from "@/lib/trip-copy";

function statusLabel(status: string, rejectionReason?: string | null) {
  switch (status) {
    case "APPROVED":
      return { title: "Ready to drive", detail: null as string | null, tone: "success" as const };
    case "PENDING":
      return {
        title: "Waiting for approval",
        detail: "Upload your documents, then wait for review.",
        tone: "warning" as const,
      };
    case "REJECTED":
      return {
        title: "Needs changes",
        detail: rejectionReason || "Update your documents and resubmit.",
        tone: "danger" as const,
      };
    case "SUSPENDED":
      return { title: "Suspended", detail: "Contact support for help.", tone: "danger" as const };
    default:
      return { title: status, detail: null, tone: "neutral" as const };
  }
}

/**
 * DS3 Phase 2 — Driver business cockpit.
 */
export default function DriverHomePage() {
  const [driver, setDriver] = useState<any>(null);
  const [offers, setOffers] = useState<any[]>([]);
  const [activeTrip, setActiveTrip] = useState<any>(null);
  const [hasVehicle, setHasVehicle] = useState(true);
  const [todayCents, setTodayCents] = useState<number | null>(null);
  const [tripsToday, setTripsToday] = useState<number | null>(null);
  const [cockpit, setCockpit] = useState<any>(null);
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

  const loadEarnings = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/driver/earnings");
      const data = await res.json();
      if (!res.ok) return;
      setTodayCents(data.earnings?.dayCents ?? 0);
      const series = data.dailySeries as { tripCount: number }[] | undefined;
      const today = series?.[series.length - 1];
      setTripsToday(today?.tripCount ?? 0);
    } catch {
      /* non-blocking */
    }
  }, []);

  const loadCockpit = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/driver/cockpit");
      const data = await res.json();
      if (res.ok) setCockpit(data.cockpit);
    } catch {
      /* non-blocking */
    }
  }, []);

  useEffect(() => {
    load();
    loadEarnings();
    loadCockpit();
    const t = setInterval(() => {
      load();
      loadEarnings();
      loadCockpit();
    }, 3000);
    return () => clearInterval(t);
  }, [load, loadEarnings, loadCockpit]);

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
        <Button onClick={() => void load()}>Try again</Button>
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
  const rating =
    typeof driver.ratingAvg === "number" ? Number(driver.ratingAvg).toFixed(1) : null;

  return (
    <div className="space-y-5">
      {/* Identity row */}
      <Link href="/driver/settings" className="flex items-center gap-3">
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
            {driver.user?.fullName || "Driver"}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <StatusChip tone={label.tone}>{label.title}</StatusChip>
            {rating ? <span className="text-xs text-text-secondary">★ {rating}</span> : null}
          </div>
        </div>
      </Link>

      {/* Earnings hero — the business */}
      <div className="rounded-[22px] bg-silver px-5 py-6">
        <p className="text-sm font-medium text-text-secondary">Today’s earnings</p>
        <Money cents={todayCents ?? 0} size="hero" className="mt-1 block" />
        <Link
          href="/driver/earnings"
          className="mt-3 inline-block text-sm font-medium text-ink underline-offset-2 hover:underline"
        >
          Full breakdown
        </Link>
      </div>

      <KpiStrip>
        <KpiStat label="Trips today" value={tripsToday ?? "—"} />
        <KpiStat label="Rating" value={rating ? `★ ${rating}` : "—"} />
        <KpiStat
          label="Accept rate"
          value={cockpit?.acceptRate != null ? `${cockpit.acceptRate}%` : "—"}
          hint="Last 30 days"
        />
        <KpiStat
          label="Complete rate"
          value={cockpit?.completionRate != null ? `${cockpit.completionRate}%` : "—"}
          hint="Last 30 days"
        />
        <KpiStat
          label="Trip hours"
          value={cockpit?.hoursOnlineApprox != null ? `${cockpit.hoursOnlineApprox}h` : "—"}
          hint="Completed trips · 30d"
        />
        <KpiStat label="Demand" value={cockpit?.demandLabel || "—"} />
        <KpiStat label="Bonus" value={cockpit?.hasBadges ? "Eligible" : "Academy"} hint={cockpit?.bonusLabel} />
        <KpiStat label="Community" value={driver.community?.name || "—"} />
      </KpiStrip>

      <OnlineToggle
        size="hero"
        online={Boolean(driver.isOnline)}
        disabled={driver.status !== "APPROVED"}
        onToggle={() => void toggleOnline()}
        demandHint={
          driver.isOnline
            ? cockpit?.demandLabel
              ? `${cockpit.demandLabel} · tap to go offline`
              : "Tap to go offline"
            : cockpit?.demandLabel
              ? `${cockpit.demandLabel} · go online to earn`
              : "Tap to receive ride requests"
        }
      />

      <div className="grid grid-cols-2 gap-2">
        <Link
          href="/driver/academy"
          className="rounded-[18px] border border-mustard/50 bg-mustard/20 px-4 py-3"
        >
          <p className="font-display text-sm font-semibold text-ink">Academy</p>
          <p className="mt-0.5 text-xs text-text-secondary">Earn badges</p>
        </Link>
        <Link
          href="/driver/lost-property"
          className="rounded-[18px] border border-border/70 bg-paper px-4 py-3"
        >
          <p className="font-display text-sm font-semibold text-ink">Lost property</p>
          <p className="mt-0.5 text-xs text-text-secondary">Report an item</p>
        </Link>
      </div>

      {!hasVehicle && driver.status === "APPROVED" ? (
        <p className="text-sm text-warning">
          Add a vehicle before accepting rides.{" "}
          <Link href="/driver/documents" className="mc-link">
            Documents
          </Link>
        </p>
      ) : null}
      {driver.status !== "APPROVED" ? (
        <p className="text-sm text-text-secondary">
          {label.detail}{" "}
          <Link href="/driver/documents" className="mc-link">
            Continue setup
          </Link>
        </p>
      ) : null}
      {error ? <p className="text-sm text-danger">{error}</p> : null}

      {activeTrip ? (
        <Card elevated className="border-mustard/50 bg-mustard/15 p-5">
          <StatusChip tone="live">Active trip</StatusChip>
          <p className="mt-2 font-display text-lg font-semibold text-ink">{activeTrip.dropoffAddress}</p>
          <p className="text-sm text-text-secondary">
            {driverStatusCopy(activeTrip.status, activeTrip.paymentMethod).title}
          </p>
          <Link href={`/driver/trips/${activeTrip.id}`} className="mt-4 block">
            <Button className="w-full" size="lg">
              Continue trip
            </Button>
          </Link>
        </Card>
      ) : null}

      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-ink">Requests</h2>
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
          const pickupKm =
            o.pickupMeters != null ? `${(o.pickupMeters / 1000).toFixed(1)} km away` : null;

          return (
            <RequestCard
              key={o.id}
              pickupAddress={o.tripRequest.pickupAddress}
              dropoffAddress={o.tripRequest.dropoffAddress}
              youEarnCents={o.youEarnCents}
              secondsLeft={secondsLeft}
              pickupKmLabel={pickupKm}
              paymentLabel={
                o.tripRequest.paymentMethod
                  ? paymentMethodLabel(o.tripRequest.paymentMethod)
                  : null
              }
              mapsUrl={gmaps}
              wazeUrl={waze}
              onAccept={() => void accept(o.id)}
              onDecline={() => void decline(o.id)}
              acceptDisabled={!!activeTrip}
            />
          );
        })}

        {!offers.length ? (
          <div className="rounded-[22px] border border-dashed border-border px-5 py-10 text-center">
            <p className="font-display text-base font-semibold text-ink">
              {activeTrip
                ? "On a trip"
                : driver.isOnline
                  ? "Waiting for riders"
                  : "Go online to receive requests"}
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-text-secondary">
              {activeTrip
                ? "Finish your active trip before new requests appear."
                : driver.isOnline
                  ? "When someone books near you, a request card appears here."
                  : "Use Go online above — then requests show in this list."}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

