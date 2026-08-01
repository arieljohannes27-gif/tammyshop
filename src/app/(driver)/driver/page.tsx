"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button, Card } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";

export default function DriverHomePage() {
  const [driver, setDriver] = useState<any>(null);
  const [offers, setOffers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/v1/driver/offers");
    const data = await res.json();
    if (res.ok) {
      setDriver(data.driver);
      setOffers(data.offers || []);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [load]);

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
    // fallback Mitchells Plain coords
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
    const res = await fetch(`/api/v1/driver/offers/${offerId}/accept`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    window.location.href = `/driver/trips/${data.trip.id}`;
  }

  if (!driver) return <p className="text-text-secondary">Loading…</p>;

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <p className="text-sm text-text-secondary">Status: {driver.status}</p>
        <h2 className="mt-1 text-2xl font-semibold text-white">
          {driver.isOnline ? "You're online" : "You're offline"}
        </h2>
        {error && <p className="mt-2 text-sm text-danger">{error}</p>}
        <Button className="mt-4 w-full" size="lg" onClick={toggleOnline} disabled={driver.status !== "APPROVED"}>
          {driver.isOnline ? "Go offline" : "Go online"}
        </Button>
        {driver.status === "PENDING" && (
          <p className="mt-3 text-sm text-warning">Upload documents and wait for admin approval.</p>
        )}
      </Card>

      <div className="space-y-3">
        <h3 className="font-semibold text-white">Incoming requests</h3>
        {offers.map((o) => (
          <Card key={o.id} className="p-4">
            <p className="font-medium text-white">{o.tripRequest.dropoffAddress}</p>
            <p className="text-sm text-text-secondary">
              {formatCurrency(o.tripRequest.estimatedFareCents)} · from {o.tripRequest.pickupAddress}
            </p>
            <Button className="mt-3 w-full" onClick={() => accept(o.id)}>
              Accept ride
            </Button>
          </Card>
        ))}
        {!offers.length && <p className="text-sm text-text-secondary">No offers right now.</p>}
      </div>

      <Link href="/driver/earnings" className="block text-sm text-primary">
        View earnings →
      </Link>
    </div>
  );
}
