"use client";

import { useEffect, useState } from "react";
import { Button, Card } from "@/components/ui";

export default function AdminDriversPage() {
  const [drivers, setDrivers] = useState<any[]>([]);

  async function load() {
    const res = await fetch("/api/v1/admin/drivers");
    const data = await res.json();
    if (res.ok) setDrivers(data.drivers);
  }

  useEffect(() => {
    load();
  }, []);

  async function review(id: string, action: "approve" | "reject" | "suspend") {
    await fetch(`/api/v1/admin/drivers/${id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, reason: action === "reject" ? "Incomplete docs" : undefined }),
    });
    load();
  }

  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold text-white">Drivers</h2>
      {drivers.map((d) => (
        <Card key={d.id} className="p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium text-white">{d.user.fullName}</p>
              <p className="text-sm text-text-secondary">
                {d.status} · {d.user.email} · docs {d.documents?.length || 0}
              </p>
              <p className="text-xs text-text-muted">
                {d.vehicles?.[0]?.plateNumber || "No vehicle"} · online {String(d.isOnline)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => review(d.id, "approve")}>
                Approve
              </Button>
              <Button size="sm" variant="secondary" onClick={() => review(d.id, "reject")}>
                Reject
              </Button>
              <Button size="sm" variant="danger" onClick={() => review(d.id, "suspend")}>
                Suspend
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
