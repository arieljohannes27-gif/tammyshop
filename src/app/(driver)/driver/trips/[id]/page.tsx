"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Input } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";

export default function DriverTripPage() {
  const { id } = useParams<{ id: string }>();
  const [trip, setTrip] = useState<any>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/v1/trips/${id}`);
    const data = await res.json();
    if (res.ok) setTrip(data.trip);
  }, [id]);

  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);

  async function action(action: string) {
    await fetch(`/api/v1/trips/${id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    load();
  }

  async function confirmCash() {
    await fetch("/api/v1/payments/cash/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tripId: id }),
    });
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

  if (!trip) return <p>Loading…</p>;

  const pickupNav = `https://www.google.com/maps/dir/?api=1&destination=${trip.pickupLat},${trip.pickupLng}`;
  const dropNav = `https://www.google.com/maps/dir/?api=1&destination=${trip.dropoffLat},${trip.dropoffLng}`;

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-5">
        <p className="text-sm text-primary">{trip.status.replace(/_/g, " ")}</p>
        <h2 className="text-2xl font-semibold text-white">{formatCurrency(trip.fareCents)}</h2>
        <p className="text-sm text-text-secondary">Pickup: {trip.pickupAddress}</p>
        <p className="text-sm text-text-secondary">Drop-off: {trip.dropoffAddress}</p>
        <div className="flex flex-wrap gap-2">
          <a href={pickupNav} target="_blank" rel="noreferrer">
            <Button variant="secondary">Navigate to pickup</Button>
          </a>
          <a href={dropNav} target="_blank" rel="noreferrer">
            <Button variant="secondary">Navigate to drop-off</Button>
          </a>
        </div>
        <div className="grid gap-2">
          {trip.status === "ACCEPTED" && (
            <Button size="lg" onClick={() => action("en-route")}>
              En route to pickup
            </Button>
          )}
          {["ACCEPTED", "DRIVER_EN_ROUTE"].includes(trip.status) && (
            <Button size="lg" onClick={() => action("arrived")}>
              Arrived
            </Button>
          )}
          {["DRIVER_ARRIVED", "DRIVER_EN_ROUTE"].includes(trip.status) && (
            <Button size="lg" onClick={() => action("start")}>
              Start trip
            </Button>
          )}
          {trip.status === "IN_PROGRESS" && (
            <Button size="lg" onClick={() => action("complete")}>
              Complete trip
            </Button>
          )}
          {trip.status === "COMPLETED" && trip.paymentMethod === "CASH" && (
            <Button size="lg" onClick={confirmCash}>
              Confirm cash received
            </Button>
          )}
        </div>
      </Card>
      <Card className="p-5">
        <h3 className="font-semibold">Chat</h3>
        <div className="mt-2 max-h-40 space-y-2 overflow-y-auto">
          {(trip.messages || []).map((m: any) => (
            <p key={m.id} className="rounded-lg bg-bg px-3 py-2 text-sm">
              {m.body}
            </p>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <Input value={msg} onChange={(e) => setMsg(e.target.value)} />
          <Button onClick={sendMessage}>Send</Button>
        </div>
      </Card>
    </div>
  );
}
