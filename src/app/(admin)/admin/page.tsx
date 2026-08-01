"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";

export default function AdminOverviewPage() {
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    fetch("/api/v1/admin/reports")
      .then((r) => r.json())
      .then((d) => setReport(d.report));
  }, []);

  if (!report) return <p>Loading…</p>;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {[
        ["GMV", formatCurrency(report.gmvCents)],
        ["Commission", formatCurrency(report.commissionCents)],
        ["Cash", formatCurrency(report.cashCents)],
        ["PayFast", formatCurrency(report.payfastCents)],
        ["Trips", String(report.trips)],
        ["Completed", String(report.completed)],
        ["Drivers", String(report.drivers)],
        ["Customers", String(report.customers)],
      ].map(([label, value]) => (
        <Card key={label} className="p-5">
          <p className="text-sm text-text-secondary">{label}</p>
          <p className="mt-1 text-2xl font-bold text-white">{value}</p>
        </Card>
      ))}
    </div>
  );
}
