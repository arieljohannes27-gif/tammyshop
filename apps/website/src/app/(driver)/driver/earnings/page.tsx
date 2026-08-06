"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input, PageHeader } from "@/components/ui";
import { DriverDailyEarningsChart } from "@/components/cab/MoneyChart";
import { formatCurrency } from "@/lib/utils";

async function downloadStatement(
  title: string,
  lines: { label: string; value: string }[],
  rows: { date: string; kept: string; trips: string }[],
) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("MitchellsCAB", 14, 18);
  doc.setFontSize(12);
  doc.text(title, 14, 28);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  let y = 40;
  for (const line of lines) {
    doc.text(`${line.label}: ${line.value}`, 14, y);
    y += 7;
  }
  y += 6;
  doc.setFont("helvetica", "bold");
  doc.text("Daily breakdown", 14, y);
  y += 8;
  doc.setFont("helvetica", "normal");
  for (const row of rows) {
    if (y > 280) {
      doc.addPage();
      y = 20;
    }
    doc.text(`${row.date}  ·  ${row.kept}  ·  ${row.trips} trips`, 14, y);
    y += 6;
  }
  doc.save(`${title.replace(/\s+/g, "-").toLowerCase()}.pdf`);
}

export default function DriverEarningsPage() {
  const [data, setData] = useState<any>(null);
  const [amount, setAmount] = useState("100");
  const [error, setError] = useState<string | null>(null);
  const [days, setDays] = useState(14);
  const [pdfBusy, setPdfBusy] = useState(false);

  async function load(windowDays = days) {
    const res = await fetch(`/api/v1/driver/earnings?days=${windowDays}`);
    const json = await res.json();
    if (res.ok) setData(json);
  }

  useEffect(() => {
    load(days);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload when days changes
  }, [days]);

  async function withdraw() {
    setError(null);
    const cents = Math.round(Number(amount) * 100);
    const res = await fetch("/api/v1/driver/withdrawals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amountCents: cents }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Withdrawal failed");
      return;
    }
    load();
  }

  if (!data) return <p className="text-sm text-text-secondary">Loading…</p>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Earnings"
        description="You keep 90%. MitchellsCAB takes 10% on completed, paid trips only."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-sm text-text-secondary">Today (you kept)</p>
          <p className="font-display text-2xl font-bold tabular">{formatCurrency(data.earnings.dayCents)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-text-secondary">This week</p>
          <p className="font-display text-2xl font-bold tabular">{formatCurrency(data.earnings.weekCents)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-text-secondary">This month</p>
          <p className="font-display text-2xl font-bold tabular">{formatCurrency(data.earnings.monthCents)}</p>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          disabled={pdfBusy}
          onClick={async () => {
            setPdfBusy(true);
            try {
              const series = (data.dailySeries || []).slice(-7);
              await downloadStatement(
                "Weekly earnings statement",
                [
                  { label: "This week", value: formatCurrency(data.earnings.weekCents) },
                  { label: "Split", value: "You 90% · Platform 10%" },
                ],
                series.map((r: any) => ({
                  date: r.label || r.date,
                  kept: formatCurrency(r.youKeptCents),
                  trips: String(r.tripCount),
                })),
              );
            } finally {
              setPdfBusy(false);
            }
          }}
        >
          PDF · Week
        </Button>
        <Button
          variant="secondary"
          disabled={pdfBusy}
          onClick={async () => {
            setPdfBusy(true);
            try {
              const series = data.dailySeries || [];
              await downloadStatement(
                "Monthly earnings statement",
                [
                  { label: "This month", value: formatCurrency(data.earnings.monthCents) },
                  { label: "Wallet available", value: formatCurrency(data.wallet?.availableCents || 0) },
                ],
                series.map((r: any) => ({
                  date: r.label || r.date,
                  kept: formatCurrency(r.youKeptCents),
                  trips: String(r.tripCount),
                })),
              );
            } finally {
              setPdfBusy(false);
            }
          }}
        >
          PDF · Month
        </Button>
      </div>

      <Card elevated className="p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-display font-semibold text-ink">Daily earnings</h3>
            <p className="text-sm text-text-secondary">What you kept each day after the 10% cut.</p>
          </div>
          <div className="flex gap-2">
            {[7, 14, 30].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setDays(n)}
                className={`rounded-[14px] px-3 py-1.5 text-sm font-medium transition ${
                  days === n ? "bg-ink text-paper" : "bg-silver text-text-secondary hover:text-ink"
                }`}
              >
                {n}d
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4">
          <DriverDailyEarningsChart data={data.dailySeries || []} />
        </div>
      </Card>

      <Card elevated className="p-5">
        <p className="text-sm text-text-secondary">Wallet available</p>
        <p className="font-display text-3xl font-bold tabular text-ink">
          {formatCurrency(data.wallet?.availableCents || 0)}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-[14px] bg-silver p-3">
            <p className="text-text-muted">You kept (all time)</p>
            <p className="font-semibold tabular text-ink">{formatCurrency(data.youKeptTotalCents || 0)}</p>
          </div>
          <div className="rounded-[14px] bg-silver p-3">
            <p className="text-text-muted">Platform 10%</p>
            <p className="font-semibold tabular text-ink">{formatCurrency(data.commissionPaidCents)}</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min="1" />
          <Button onClick={withdraw}>Withdraw (R)</Button>
        </div>
        {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      </Card>

      {(data.recent || []).length ? (
        <Card className="p-5">
          <h3 className="font-display font-semibold text-ink">Recent paid trips</h3>
          <div className="mt-3 space-y-3">
            {data.recent.map((t: any) => (
              <div key={t.id} className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0">
                <div>
                  <p className="text-sm font-medium text-ink">{t.dropoffAddress}</p>
                  <p className="text-xs text-text-muted">
                    Fare {formatCurrency(t.fareCents)} · Platform {formatCurrency(t.platformCents)}
                  </p>
                </div>
                <p className="font-display font-bold tabular text-ink">{formatCurrency(t.youEarnCents)}</p>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {(data.withdrawals || []).length ? (
        <Card className="p-5">
          <h3 className="font-display font-semibold text-ink">Withdrawals</h3>
          <div className="mt-3 space-y-2">
            {data.withdrawals.map((w: any) => (
              <div key={w.id} className="flex justify-between text-sm">
                <span className="text-text-secondary">
                  {w.status} · {new Date(w.createdAt).toLocaleDateString()}
                </span>
                <span className="font-medium tabular text-ink">{formatCurrency(w.amountCents)}</span>
              </div>
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
