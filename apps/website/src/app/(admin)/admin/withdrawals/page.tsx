"use client";

import { useEffect, useState } from "react";
import { Button, Card } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/v1/admin/withdrawals");
    const data = await res.json();
    if (res.ok) setWithdrawals(data.withdrawals || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function act(id: string, action: "approve" | "reject" | "paid") {
    setError(null);
    const res = await fetch("/api/v1/admin/withdrawals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Action failed");
      return;
    }
    load();
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">Withdrawals</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Approve, mark paid after bank transfer, or reject (returns funds to wallet).
        </p>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {withdrawals.map((w) => (
        <Card key={w.id} className="p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium text-ink">
                {w.driver?.user?.fullName} · {formatCurrency(w.amountCents)}
              </p>
              <p className="text-sm text-text-secondary">
                {w.status} · {new Date(w.createdAt).toLocaleString()}
              </p>
              <p className="text-xs text-text-muted">
                Wallet available {formatCurrency(w.driver?.wallet?.availableCents || 0)} · pending{" "}
                {formatCurrency(w.driver?.wallet?.pendingCents || 0)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {w.status === "PENDING" ? (
                <>
                  <Button size="sm" onClick={() => act(w.id, "approve")}>
                    Approve
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => act(w.id, "reject")}>
                    Reject
                  </Button>
                </>
              ) : null}
              {w.status === "APPROVED" || w.status === "PENDING" ? (
                <Button size="sm" variant="secondary" onClick={() => act(w.id, "paid")}>
                  Mark paid
                </Button>
              ) : null}
            </div>
          </div>
        </Card>
      ))}
      {!withdrawals.length ? (
        <Card className="p-6 text-center text-sm text-text-secondary">No withdrawal requests.</Card>
      ) : null}
    </div>
  );
}
