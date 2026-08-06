"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, Skeleton } from "@/components/ui";
import { EmptyState, Money, StatusChip } from "@/components/ds";
import { format } from "date-fns";

export default function DriverTripsPage() {
  const [trips, setTrips] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/driver/earnings")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Failed");
        setTrips(d.recent || []);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed"));
  }, []);

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!trips) return <Skeleton className="h-40 w-full" />;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Trips</h1>
        <p className="mt-1 text-sm text-text-secondary">Recent completed trips</p>
      </div>

      {!trips.length ? (
        <EmptyState
          title="No trips yet"
          detail="Go online on Drive to receive requests. Completed trips will show here."
          actionLabel="Go to Drive"
          href="/driver"
        />
      ) : (
        <ul className="space-y-3">
          {trips.map((t) => (
            <li key={t.id}>
              <Link href={`/driver/trips/${t.id}`}>
                <Card elevated className="p-4 transition hover:border-mustard/40">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{t.dropoffAddress}</p>
                      <p className="mt-1 text-xs text-text-muted">
                        {t.paidAt ? format(new Date(t.paidAt), "dd MMM · HH:mm") : t.status}
                      </p>
                    </div>
                    <div className="text-right">
                      <Money cents={t.youEarnCents} size="sm" />
                      <div className="mt-1">
                        <StatusChip tone={t.status === "PAID" ? "success" : "neutral"}>
                          {t.status}
                        </StatusChip>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
