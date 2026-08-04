"use client";

import { useEffect, useState } from "react";
import { Button, Card } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";
import { paymentMethodLabel } from "@/lib/payment-labels";

export default function AdminLiveTripsPage() {
  const [trips, setTrips] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/v1/admin/trips/live");
    const d = await res.json();
    if (res.ok) {
      setTrips(d.trips || []);
      setDrivers(d.drivers || []);
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  async function cancelTrip(id: string) {
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/v1/trips/${id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", reason: "Cancelled by operations" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not cancel");
        return;
      }
      load();
    } finally {
      setBusyId(null);
    }
  }

  async function markCashPaid(id: string) {
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch("/api/v1/payments/cash/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not mark paid");
        return;
      }
      load();
    } finally {
      setBusyId(null);
    }
  }

  const live = trips.filter((t) =>
    ["SEARCHING", "ACCEPTED", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED", "IN_PROGRESS"].includes(t.status),
  );
  const awaitingPay = trips.filter((t) => ["COMPLETED", "FAILED_PAYMENT"].includes(t.status));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">Live network</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Active trips, payment waits, and online supply. Auto-refreshes every 5 seconds.
        </p>
        {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      </div>

      <section>
        <h3 className="mb-3 font-display text-lg font-semibold text-ink">
          Live trips ({live.length})
        </h3>
        <div className="space-y-3">
          {live.map((t) => (
            <Card key={t.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-ink">
                    {t.status.replace(/_/g, " ")} · {formatCurrency(t.fareCents)} ·{" "}
                    {paymentMethodLabel(t.paymentMethod)}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {t.customer?.user?.fullName} → {t.driver?.user?.fullName || "Searching…"}
                  </p>
                  <p className="text-xs text-text-muted">
                    {t.pickupAddress} → {t.dropoffAddress}
                  </p>
                  {t.vehicle ? (
                    <p className="text-xs text-text-muted">
                      {t.vehicle.colour} {t.vehicle.make} {t.vehicle.model} · {t.vehicle.plateNumber}
                    </p>
                  ) : null}
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={busyId === t.id}
                  onClick={() => cancelTrip(t.id)}
                >
                  Cancel
                </Button>
              </div>
            </Card>
          ))}
          {!live.length && <p className="text-sm text-text-secondary">No active trips.</p>}
        </div>
      </section>

      <section>
        <h3 className="mb-3 font-display text-lg font-semibold text-ink">
          Awaiting payment ({awaitingPay.length})
        </h3>
        <div className="space-y-3">
          {awaitingPay.map((t) => (
            <Card key={t.id} className="border-mustard/40 bg-mustard/10 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-ink">
                    {t.status.replace(/_/g, " ")} · {formatCurrency(t.fareCents)} ·{" "}
                    {paymentMethodLabel(t.paymentMethod)}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {t.customer?.user?.fullName} · driver {t.driver?.user?.fullName || "—"}
                  </p>
                  <p className="text-xs text-text-muted">{t.dropoffAddress}</p>
                </div>
                <Button
                  size="sm"
                  disabled={busyId === t.id}
                  onClick={() => markCashPaid(t.id)}
                >
                  Mark cash paid
                </Button>
              </div>
            </Card>
          ))}
          {!awaitingPay.length && <p className="text-sm text-text-secondary">None waiting.</p>}
        </div>
      </section>

      <section>
        <h3 className="mb-3 font-display text-lg font-semibold text-ink">
          Online drivers ({drivers.length})
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {drivers.map((d) => (
            <Card key={d.id} className="p-4">
              <p className="font-medium text-ink">{d.user.fullName}</p>
              <p className="text-sm text-text-secondary">
                {d.vehicles?.[0]?.plateNumber || "No plate"} ·{" "}
                {d.lastLat != null ? `${d.lastLat.toFixed(4)}, ${d.lastLng.toFixed(4)}` : "No GPS yet"}
              </p>
            </Card>
          ))}
          {!drivers.length && <p className="text-sm text-text-secondary">No drivers online.</p>}
        </div>
      </section>
    </div>
  );
}
