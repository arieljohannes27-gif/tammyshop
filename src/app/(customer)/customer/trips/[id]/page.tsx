"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Input } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";

export default function CustomerTripPage() {
  const { id } = useParams<{ id: string }>();
  const [trip, setTrip] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [stars, setStars] = useState(5);
  const [error, setError] = useState<string | null>(null);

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

  async function payCash() {
    const res = await fetch("/api/v1/payments/cash/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tripId: id }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error);
      return;
    }
    load();
  }

  async function payPayFast() {
    const res = await fetch("/api/v1/payments/payfast/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tripId: id }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    if (data.checkout?.simulated || data.payment) {
      load();
      return;
    }
    const form = document.createElement("form");
    form.method = "POST";
    form.action = data.checkout.action;
    Object.entries(data.checkout.fields).forEach(([k, v]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = k;
      input.value = String(v);
      form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
  }

  async function sendMessage() {
    if (!msg.trim()) return;
    await fetch(`/api/v1/trips/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: msg }),
    });
    setMsg("");
    load();
  }

  async function rate() {
    await fetch(`/api/v1/trips/${id}/ratings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stars }),
    });
    load();
  }

  if (!trip) return <p className="text-text-secondary">Loading trip…</p>;

  const driverPhone = trip.driver?.user?.phone;
  const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${trip.dropoffLat},${trip.dropoffLng}`;

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <p className="text-sm text-primary">{trip.status.replace(/_/g, " ")}</p>
        <h2 className="mt-1 text-2xl font-semibold text-white">{formatCurrency(trip.fareCents)}</h2>
        <p className="mt-3 text-sm text-text-secondary">From {trip.pickupAddress}</p>
        <p className="text-sm text-text-secondary">To {trip.dropoffAddress}</p>
        {trip.driver && (
          <div className="mt-4 rounded-xl bg-bg p-3 text-sm">
            <p className="font-medium text-white">{trip.driver.user.fullName}</p>
            <p className="text-text-secondary">
              {trip.vehicle?.plateNumber} · ★ {trip.driver.ratingAvg.toFixed(1)}
            </p>
            <div className="mt-2 flex gap-2">
              {driverPhone && (
                <a href={`tel:${driverPhone}`}>
                  <Button size="sm">Call driver</Button>
                </a>
              )}
              <a href={navUrl} target="_blank" rel="noreferrer">
                <Button size="sm" variant="secondary">
                  Open map
                </Button>
              </a>
            </div>
          </div>
        )}
        {error && <p className="mt-2 text-sm text-danger">{error}</p>}
        {trip.status === "COMPLETED" && trip.paymentMethod === "CASH" && (
          <Button className="mt-4 w-full" size="lg" onClick={payCash}>
            Confirm cash paid
          </Button>
        )}
        {trip.status === "COMPLETED" && trip.paymentMethod === "PAYFAST" && (
          <Button className="mt-4 w-full" size="lg" onClick={payPayFast}>
            Pay with PayFast
          </Button>
        )}
        {["PAID", "COMPLETED"].includes(trip.status) && (
          <div className="mt-4 flex items-center gap-2">
            <select
              className="h-11 rounded-xl border border-border bg-surface px-3"
              value={stars}
              onChange={(e) => setStars(Number(e.target.value))}
            >
              {[5, 4, 3, 2, 1].map((s) => (
                <option key={s} value={s}>
                  {s} stars
                </option>
              ))}
            </select>
            <Button onClick={rate}>Rate driver</Button>
          </div>
        )}
      </Card>

      <Card className="p-5">
        <h3 className="font-semibold text-white">Chat</h3>
        <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">
          {(trip.messages || []).map((m: any) => (
            <div key={m.id} className="rounded-lg bg-bg px-3 py-2 text-sm">
              <span className="text-text-muted">{m.sender?.fullName || "User"}: </span>
              {m.body}
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <Input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Message…" />
          <Button onClick={sendMessage}>Send</Button>
        </div>
      </Card>
    </div>
  );
}
