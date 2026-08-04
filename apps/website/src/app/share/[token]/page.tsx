"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { RideMap } from "@/components/cab/RideMap";
import { Button, Card, Skeleton } from "@/components/ui";
import { BrandLogo } from "@/components/cab/BrandLogo";

type SharePayload = {
  product?: string;
  status: string;
  title: string;
  detail: string;
  pickupAddress: string;
  dropoffAddress: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
  driverName: string | null;
  driverPhotoUrl?: string | null;
  driverRating?: number | null;
  vehicle: {
    colour: string;
    make: string;
    model: string;
    plateNumber: string;
    photoUrl?: string | null;
  } | null;
  bookedForOther?: boolean;
  passengerName?: string | null;
  passengerIsChild?: boolean;
  etaMinutes?: number | null;
  driverLat: number | null;
  driverLng: number | null;
  cancelReason: string | null;
  updatedAt: string;
  disclaimer?: string;
};

export default function PublicSharePage() {
  const { token } = useParams<{ token: string }>();
  const [share, setShare] = useState<SharePayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/v1/share/${token}`);
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Trip not found");
      setShare(null);
      return;
    }
    setError(null);
    setShare(data.share);
  }, [token]);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  if (error && !share) {
    return (
      <div className="mc-atmosphere min-h-screen px-5 py-16">
        <div className="mx-auto max-w-md text-center">
          <BrandLogo />
          <p className="mt-8 text-text-secondary">{error}</p>
          <Link href="/" className="mt-6 inline-block">
            <Button>Go to MitchellsCAB</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!share) {
    return (
      <div className="mx-auto max-w-md space-y-4 px-5 py-16">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const vehicleLabel = share.vehicle
    ? [share.vehicle.colour, share.vehicle.make, share.vehicle.model]
        .filter(Boolean)
        .join(" · ")
    : null;

  const driverPoint =
    share.driverLat != null && share.driverLng != null
      ? { lat: share.driverLat, lng: share.driverLng }
      : null;

  const etaText =
    share.etaMinutes == null
      ? null
      : share.etaMinutes === 0
        ? "At pickup"
        : `~${share.etaMinutes} min ETA`;

  return (
    <div className="mc-atmosphere min-h-screen">
      <div className="mx-auto max-w-md space-y-4 px-5 py-10">
        <BrandLogo />
        <div>
          <p className="mc-live text-sm">SafeJourney™</p>
          <p className="mt-1 text-sm text-text-muted">Live trip share · updates every few seconds</p>
        </div>

        <Card elevated className="p-6">
          <p className="mc-live text-sm">{share.title}</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink">{share.detail}</h1>
          {etaText ? (
            <p className="mt-2 text-sm font-semibold tabular text-ink">{etaText}</p>
          ) : null}
          <div className="mt-4 space-y-1 text-sm text-text-secondary">
            <p>From: {share.pickupAddress}</p>
            <p>To: {share.dropoffAddress}</p>
            {share.bookedForOther && share.passengerName ? (
              <p>
                Passenger: {share.passengerName}
                {share.passengerIsChild ? " (child)" : ""}
              </p>
            ) : null}
          </div>
          {share.driverName ? (
            <div className="mt-4 flex gap-3 rounded-[16px] bg-silver p-4">
              {share.driverPhotoUrl ? (
                <Image
                  src={share.driverPhotoUrl}
                  alt=""
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-full object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-mustard/40 font-display text-lg font-bold text-ink">
                  {share.driverName.slice(0, 1)}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-display font-semibold text-ink">{share.driverName}</p>
                {share.driverRating != null ? (
                  <p className="text-xs text-text-muted">{share.driverRating.toFixed(1)} ★</p>
                ) : null}
                {vehicleLabel ? <p className="text-sm text-text-secondary">{vehicleLabel}</p> : null}
                {share.vehicle?.plateNumber ? (
                  <p className="mt-1 font-mono text-sm font-semibold tracking-wide text-ink">
                    {share.vehicle.plateNumber}
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-text-secondary">Waiting for a driver to accept…</p>
          )}
          {share.cancelReason ? (
            <p className="mt-3 text-sm text-danger">Cancelled: {share.cancelReason}</p>
          ) : null}
        </Card>

        <RideMap
          pickup={{ lat: share.pickupLat, lng: share.pickupLng }}
          dropoff={{ lat: share.dropoffLat, lng: share.dropoffLng }}
          driver={driverPoint}
          height={240}
        />

        <p className="text-center text-xs leading-relaxed text-text-muted">
          {share.disclaimer ||
            "SafeJourney™ facilitates sharing and contact — MitchellsCAB is not emergency services. Call 10111 if you need police."}
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/register?role=CUSTOMER">
            <Button size="sm">Book a Ride</Button>
          </Link>
          <Link href="/safety">
            <Button size="sm" variant="secondary">
              Safety
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
