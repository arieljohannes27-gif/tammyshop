"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigation } from "lucide-react";
import { Button, Card, Input, Skeleton } from "@/components/ui";
import { RideMap } from "@/components/cab/RideMap";
import { formatCurrency } from "@/lib/utils";
import { CANCEL_REASONS_DRIVER, driverStatusCopy } from "@/lib/trip-copy";
import { getNavigationUrl } from "@/lib/maps";

export default function DriverTripPage() {
  const { id } = useParams<{ id: string }>();
  const [trip, setTrip] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS_DRIVER[0]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/v1/trips/${id}`);
    const data = await res.json();
    if (res.ok) setTrip(data.trip);
  }, [id]);

  useEffect(() => {
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [load]);

  const copy = useMemo(
    () => driverStatusCopy(trip?.status || "ACCEPTED", trip?.paymentMethod),
    [trip?.status, trip?.paymentMethod],
  );

  const youEarn = useMemo(() => {
    if (!trip) return 0;
    return trip.fareCents - Math.round((trip.fareCents * trip.commissionBps) / 10000);
  }, [trip]);

  const platform = useMemo(() => (trip ? trip.fareCents - youEarn : 0), [trip, youEarn]);

  async function doAction(action: string) {
    setError(null);
    const res = await fetch(`/api/v1/trips/${id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Action failed");
      return;
    }
    load();
  }

  async function confirmCash() {
    setError(null);
    const res = await fetch("/api/v1/payments/cash/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tripId: id }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Could not confirm cash");
      return;
    }
    load();
  }

  async function sendMessage() {
    await fetch(`/api/v1/trips/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: msg }),
    });
    setMsg("");
    load();
  }

  async function cancel() {
    const res = await fetch(`/api/v1/trips/${id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel", reason: cancelReason }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Could not cancel");
      return;
    }
    setCancelOpen(false);
    load();
  }

  if (!trip) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  const pickupNav = getNavigationUrl({ lat: trip.pickupLat, lng: trip.pickupLng });
  const dropNav = getNavigationUrl({ lat: trip.dropoffLat, lng: trip.dropoffLng });
  const wazePickup = `https://waze.com/ul?ll=${trip.pickupLat}%2C${trip.pickupLng}&navigate=yes`;
  const wazeDrop = `https://waze.com/ul?ll=${trip.dropoffLat}%2C${trip.dropoffLng}&navigate=yes`;
  const canCancel =
    !["COMPLETED", "PAID", "RATED"].includes(trip.status) && !String(trip.status).startsWith("CANCELLED");
  const target =
    ["ACCEPTED", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED"].includes(trip.status)
      ? { lat: trip.pickupLat, lng: trip.pickupLng }
      : { lat: trip.dropoffLat, lng: trip.dropoffLng };
  const selfLoc =
    trip.driver?.lastLat != null && trip.driver?.lastLng != null
      ? { lat: trip.driver.lastLat as number, lng: trip.driver.lastLng as number }
      : null;
  const riderName = trip.customer?.user?.fullName;
  const riderPhone = trip.customer?.user?.phone;

  return (
    <div className="space-y-4">
      <Card elevated className="space-y-4 p-6">
        <div>
          <p className="mc-live text-sm">{copy.title}</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink">{copy.detail}</h2>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-[16px] bg-silver p-4">
          <div>
            <p className="text-xs text-text-muted">You keep (90%)</p>
            <p className="font-display text-2xl font-bold tabular text-ink">{formatCurrency(youEarn)}</p>
          </div>
          <div>
            <p className="text-xs text-text-muted">Fare</p>
            <p className="font-display text-2xl font-bold tabular text-ink">{formatCurrency(trip.fareCents)}</p>
          </div>
          <p className="col-span-2 text-xs text-text-muted">Platform 10%: {formatCurrency(platform)}</p>
        </div>

        <div className="space-y-1 text-sm text-text-secondary">
          <p>Pickup: {trip.pickupAddress}</p>
          <p>Drop-off: {trip.dropoffAddress}</p>
          {riderName ? <p>Rider: {riderName}</p> : null}
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={["IN_PROGRESS", "COMPLETED", "PAID"].includes(trip.status) ? dropNav : pickupNav}
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="secondary" size="sm">
              <Navigation className="h-4 w-4" /> Google Maps
            </Button>
          </a>
          <a
            href={["IN_PROGRESS", "COMPLETED", "PAID"].includes(trip.status) ? wazeDrop : wazePickup}
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="secondary" size="sm">
              Waze
            </Button>
          </a>
          {riderPhone ? (
            <a href={`tel:${riderPhone}`}>
              <Button variant="secondary" size="sm">
                Call rider
              </Button>
            </a>
          ) : null}
        </div>

        {trip.cancelReason && String(trip.status).startsWith("CANCELLED") ? (
          <p className="mt-3 text-sm text-danger">Cancelled: {trip.cancelReason}</p>
        ) : null}

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        <div className="grid gap-2">
          {trip.status === "ACCEPTED" ? (
            <Button size="lg" onClick={() => doAction("en-route")}>
              I’m on my way
            </Button>
          ) : null}
          {["ACCEPTED", "DRIVER_EN_ROUTE"].includes(trip.status) ? (
            <Button size="lg" onClick={() => doAction("arrived")}>
              I’ve arrived
            </Button>
          ) : null}
          {trip.status === "DRIVER_ARRIVED" ? (
            <Button size="lg" onClick={() => doAction("start")}>
              Start trip
            </Button>
          ) : null}
          {trip.status === "IN_PROGRESS" ? (
            <Button size="lg" onClick={() => doAction("complete")}>
              Complete trip
            </Button>
          ) : null}
          {trip.status === "COMPLETED" && trip.paymentMethod === "CASH" ? (
            <Button size="lg" onClick={confirmCash}>
              Confirm cash received
            </Button>
          ) : null}
          {trip.status === "COMPLETED" && (trip.paymentMethod === "CARD" || trip.paymentMethod === "PAYFAST") ? (
            <div className="space-y-2">
              <p className="rounded-[16px] bg-silver px-4 py-3 text-sm text-text-secondary">
                Waiting for the rider to finish card payment. Your wallet updates when it’s paid.
              </p>
              <Button size="lg" variant="secondary" onClick={confirmCash}>
                Rider paid cash instead
              </Button>
            </div>
          ) : null}
          {trip.status === "FAILED_PAYMENT" ? (
            <div className="space-y-2">
              <p className="rounded-[16px] bg-silver px-4 py-3 text-sm text-warning">
                Card payment didn’t complete. Confirm cash if you collected it, or wait for the rider to
                retry card.
              </p>
              <Button size="lg" onClick={confirmCash}>
                Confirm cash received
              </Button>
            </div>
          ) : null}
          {["PAID", "RATED"].includes(trip.status) ? (
            <div className="rounded-[16px] bg-mustard/25 px-4 py-3 text-sm">
              <p className="font-medium text-ink">Paid — {formatCurrency(youEarn)} added to your wallet.</p>
              <Link href="/driver/earnings" className="mc-link mt-2 inline-block">
                View earnings →
              </Link>
            </div>
          ) : null}
        </div>

        {canCancel ? (
          <div>
            {!cancelOpen ? (
              <Button variant="ghost" className="text-danger" onClick={() => setCancelOpen(true)}>
                Cancel ride
              </Button>
            ) : (
              <div className="space-y-3 rounded-[18px] border border-border p-4">
                <p className="text-sm font-medium text-ink">Why cancel?</p>
                {CANCEL_REASONS_DRIVER.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setCancelReason(reason)}
                    className={`w-full rounded-[14px] px-3 py-2.5 text-left text-sm ${
                      cancelReason === reason ? "bg-mustard/30 text-ink" : "bg-silver text-text-secondary"
                    }`}
                  >
                    {reason}
                  </button>
                ))}
                <div className="flex gap-2">
                  <Button variant="secondary" className="flex-1" onClick={() => setCancelOpen(false)}>
                    Keep ride
                  </Button>
                  <Button className="flex-1" variant="danger" onClick={cancel}>
                    Confirm cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Card>

      <RideMap
        pickup={{ lat: trip.pickupLat, lng: trip.pickupLng }}
        dropoff={{ lat: trip.dropoffLat, lng: trip.dropoffLng }}
        driver={selfLoc || target}
        height={240}
      />

      <Card className="p-5">
        <h3 className="font-display font-semibold text-ink">Chat with rider</h3>
        <div className="mt-2 max-h-40 space-y-2 overflow-y-auto">
          {(trip.messages || []).map((m: any) => (
            <p key={m.id} className="rounded-[14px] bg-silver px-3 py-2 text-sm">
              <span className="text-text-muted">{m.sender?.fullName || "User"}: </span>
              {m.body}
            </p>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <Input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Message…" />
          <Button onClick={sendMessage}>Send</Button>
        </div>
      </Card>

      <p className="text-center text-sm text-text-muted">
        Need help?{" "}
        <Link href="/driver/support" className="mc-link">
          Contact support
        </Link>
      </p>
    </div>
  );
}
