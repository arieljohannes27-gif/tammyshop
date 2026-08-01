"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";

export default function AdminLiveTripsPage() {
  const [trips, setTrips] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);

  useEffect(() => {
    const load = () =>
      fetch("/api/v1/admin/trips/live")
        .then((r) => r.json())
        .then((d) => {
          setTrips(d.trips || []);
          setDrivers(d.drivers || []);
        });
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 text-xl font-semibold text-white">Live trips</h2>
        <div className="space-y-3">
          {trips.map((t) => (
            <Card key={t.id} className="p-4">
              <p className="font-medium text-white">
                {t.status} · {formatCurrency(t.fareCents)}
              </p>
              <p className="text-sm text-text-secondary">
                {t.customer?.user?.fullName} → {t.driver?.user?.fullName || "Searching…"}
              </p>
              <p className="text-xs text-text-muted">{t.pickupAddress} → {t.dropoffAddress}</p>
            </Card>
          ))}
          {!trips.length && <p className="text-text-secondary">No active trips.</p>}
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-semibold text-white">Online drivers ({drivers.length})</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {drivers.map((d) => (
            <Card key={d.id} className="p-4">
              <p className="font-medium text-white">{d.user.fullName}</p>
              <p className="text-sm text-text-secondary">
                {d.lastLat?.toFixed(4)}, {d.lastLng?.toFixed(4)}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
