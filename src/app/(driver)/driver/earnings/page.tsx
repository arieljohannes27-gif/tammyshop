"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";

export default function DriverEarningsPage() {
  const [data, setData] = useState<any>(null);
  const [amount, setAmount] = useState("100");

  async function load() {
    const res = await fetch("/api/v1/driver/earnings");
    const json = await res.json();
    if (res.ok) setData(json);
  }

  useEffect(() => {
    load();
  }, []);

  async function withdraw() {
    const cents = Math.round(Number(amount) * 100);
    await fetch("/api/v1/driver/withdrawals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amountCents: cents }),
    });
    load();
  }

  if (!data) return <p>Loading…</p>;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-sm text-text-secondary">Today</p>
          <p className="text-2xl font-bold">{formatCurrency(data.earnings.dayCents)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-text-secondary">This week</p>
          <p className="text-2xl font-bold">{formatCurrency(data.earnings.weekCents)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-text-secondary">This month</p>
          <p className="text-2xl font-bold">{formatCurrency(data.earnings.monthCents)}</p>
        </Card>
      </div>
      <Card className="p-5">
        <p className="text-sm text-text-secondary">Wallet available</p>
        <p className="text-3xl font-bold text-white">
          {formatCurrency(data.wallet?.availableCents || 0)}
        </p>
        <p className="mt-2 text-sm text-text-secondary">
          Commission paid to platform: {formatCurrency(data.commissionPaidCents)}
        </p>
        <div className="mt-4 flex gap-2">
          <Input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" />
          <Button onClick={withdraw}>Withdraw (R)</Button>
        </div>
      </Card>
    </div>
  );
}
