"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, PageHeader, Skeleton } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";

export default function AdminOverviewPage() {
  const [report, setReport] = useState<any>(null);
  const [queues, setQueues] = useState<any>(null);
  const [payments, setPayments] = useState<any>(null);

  useEffect(() => {
    fetch("/api/v1/admin/reports")
      .then((r) => r.json())
      .then((d) => {
        setReport(d.report);
        setQueues(d.queues);
        setPayments(d.payments);
      });
  }, []);

  if (!report || !queues) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      </div>
    );
  }

  const queueCards = [
    { label: "Drivers awaiting approval", value: queues.pendingDrivers, href: "/admin/drivers", warn: queues.pendingDrivers > 0 },
    { label: "Open support tickets", value: queues.openTickets, href: "/admin/support", warn: queues.openTickets > 0 },
    { label: "Active trips", value: queues.activeTrips, href: "/admin/trips", warn: false },
    { label: "Awaiting payment", value: queues.awaitingPayment, href: "/admin/trips", warn: queues.awaitingPayment > 0 },
    { label: "Pending withdrawals", value: queues.pendingWithdrawals, href: "/admin/withdrawals", warn: queues.pendingWithdrawals > 0 },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Today’s queues"
        description="Work these first — then check network health."
      />
      <div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {queueCards.map((q) => (
            <Link key={q.label} href={q.href}>
              <Card className={`p-5 transition hover:-translate-y-0.5 ${q.warn ? "border-mustard/50 bg-mustard/10" : ""}`}>
                <p className="text-sm text-text-secondary">{q.label}</p>
                <p className="mt-1 font-display text-3xl font-bold tabular text-ink">{q.value}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-ink">Network</h2>
          <Link
            href="/admin/financials"
            className="text-sm font-medium text-ink underline underline-offset-2 hover:opacity-70"
          >
            Open financials &amp; charts →
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["GMV (paid)", formatCurrency(report.gmvCents)],
            ["Commission", formatCurrency(report.commissionCents)],
            ["Cash", formatCurrency(report.cashCents)],
            ["Card", formatCurrency(report.payfastCents)],
            ["Paid trips", String(report.completed)],
            ["All trips", String(report.trips)],
            ["Approved drivers", String(report.drivers)],
            ["Customers", String(report.customers)],
          ].map(([label, value]) => (
            <Card key={label} className="p-5">
              <p className="text-sm text-text-secondary">{label}</p>
              <p className="mt-1 font-display text-2xl font-bold tabular text-ink">{value}</p>
            </Card>
          ))}
        </div>
      </div>

      {payments ? (
        <Card
          className={`p-5 ${
            payments.productionSafe
              ? "border-success/30"
              : "border-mustard/50 bg-mustard/10"
          }`}
        >
          <p className="font-display font-semibold text-ink">PayFast / card launch</p>
          <p className="mt-2 text-sm text-text-secondary">
            Provider {payments.provider || "payfast"} ·{" "}
            {payments.configured ? "keys set" : "keys missing"} ·{" "}
            {payments.sandbox ? "sandbox" : "live host"} · productionSafe:{" "}
            <span className="font-semibold text-ink">{String(payments.productionSafe)}</span>
            {typeof payments.liveReady === "boolean" ? (
              <>
                {" "}
                · liveReady: <span className="font-semibold text-ink">{String(payments.liveReady)}</span>
              </>
            ) : null}
          </p>
          {payments.checklist ? (
            <ul className="mt-3 space-y-1 text-sm text-text-secondary">
              {(
                [
                  ["merchantId", "Merchant ID"],
                  ["merchantKey", "Merchant key"],
                  ["passphrase", "Passphrase"],
                  ["appUrlHttps", "NEXT_PUBLIC_APP_URL is https"],
                  ["simulationOff", "Simulation off"],
                ] as const
              ).map(([key, label]) => (
                <li key={key}>
                  {payments.checklist[key] ? "✓" : "○"} {label}
                </li>
              ))}
              <li>
                {payments.checklist.sandboxMode ? "○" : "✓"} Live host (PAYFAST_SANDBOX=false)
                {payments.checklist.sandboxMode ? " — still sandbox" : ""}
              </li>
            </ul>
          ) : null}
          {!payments.productionSafe ? (
            <p className="mt-3 text-sm text-ink">
              Set PayFast env on Vercel, then confirm{" "}
              <code className="text-xs">GET /api/v1/health</code> →{" "}
              <code className="text-xs">payments.productionSafe: true</code>. See{" "}
              <span className="font-medium">docs/operating-system/PF-PAYFAST-LAUNCH.md</span>.
            </p>
          ) : payments.sandbox ? (
            <p className="mt-3 text-sm text-text-secondary">
              Sandbox OK for testing. Flip <code className="text-xs">PAYFAST_SANDBOX=false</code> for
              live merchant charges.
            </p>
          ) : (
            <p className="mt-3 text-sm text-text-secondary">Live card checkout path is ready.</p>
          )}
        </Card>
      ) : null}
    </div>
  );
}
