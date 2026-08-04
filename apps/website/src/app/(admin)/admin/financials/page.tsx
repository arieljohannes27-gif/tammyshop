"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, PageHeader, Skeleton } from "@/components/ui";
import { NetworkMoneyChart, TopDriversChart } from "@/components/cab/MoneyChart";
import { formatCurrency } from "@/lib/utils";

export default function AdminFinancialsPage() {
  const [days, setDays] = useState(14);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    fetch(`/api/v1/admin/reports?days=${days}`)
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error || "Failed to load");
        setData(json);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"));
  }, [days]);

  if (error) {
    return <p className="text-sm text-danger">{error}</p>;
  }

  if (!data?.report || !data?.series) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  const { report, window, series, topDrivers } = data;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Financials"
        description="GMV, platform commission, and what drivers took home — by day."
      />

      <div className="flex flex-wrap gap-2">
        {[7, 14, 30].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setDays(n)}
            className={`rounded-[14px] px-3 py-1.5 text-sm font-medium transition ${
              days === n ? "bg-ink text-paper" : "bg-silver text-text-secondary hover:text-ink"
            }`}
          >
            Last {n} days
          </button>
        ))}
        <Link href="/admin" className="ml-auto text-sm text-text-secondary underline-offset-2 hover:underline">
          Back to overview
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Window GMV", formatCurrency(window.gmvCents)],
          ["Driver take-home", formatCurrency(window.driverEarningsCents)],
          ["Platform 10%", formatCurrency(window.commissionCents)],
          ["Paid trips", String(window.tripCount)],
        ].map(([label, value]) => (
          <Card key={label} className="p-5">
            <p className="text-sm text-text-secondary">{label}</p>
            <p className="mt-1 font-display text-2xl font-bold tabular text-ink">{value}</p>
          </Card>
        ))}
      </div>

      <Card elevated className="p-5">
        <h2 className="font-display text-lg font-semibold text-ink">Daily money flow</h2>
        <p className="mt-1 text-sm text-text-secondary">
          All-time network: GMV {formatCurrency(report.gmvCents)} · Commission{" "}
          {formatCurrency(report.commissionCents)}
        </p>
        <div className="mt-4">
          <NetworkMoneyChart data={series} />
        </div>
      </Card>

      <Card elevated className="p-5">
        <h2 className="font-display text-lg font-semibold text-ink">Top drivers (take-home)</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Ranked by what drivers kept after the 10% platform cut in this window.
        </p>
        <div className="mt-4">
          <TopDriversChart data={topDrivers || []} />
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card className="p-5">
          <p className="text-sm text-text-secondary">Cash (all time)</p>
          <p className="mt-1 font-display text-2xl font-bold tabular text-ink">
            {formatCurrency(report.cashCents)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-text-secondary">Card (all time)</p>
          <p className="mt-1 font-display text-2xl font-bold tabular text-ink">
            {formatCurrency(report.cardCents ?? report.payfastCents)}
          </p>
        </Card>
      </div>
    </div>
  );
}
