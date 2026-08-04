"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Card, Input } from "@/components/ui";
import { missingRequiredDocTypes } from "@/lib/trust";

const DOC_LABELS: Record<string, string> = {
  LICENCE: "Licence",
  PDP: "PDP",
  ID: "ID",
  VEHICLE_REG: "Vehicle reg",
  VEHICLE_PHOTO: "Vehicle photo",
};

export default function AdminDriversPage() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [filter, setFilter] = useState<"PENDING" | "ALL">("PENDING");
  const [error, setError] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("Incomplete or unclear documents");
  const [expanded, setExpanded] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/v1/admin/drivers");
    const data = await res.json();
    if (res.ok) setDrivers(data.drivers);
  }

  useEffect(() => {
    load();
  }, []);

  const visible = useMemo(() => {
    if (filter === "PENDING") return drivers.filter((d) => d.status === "PENDING");
    return drivers;
  }, [drivers, filter]);

  async function review(id: string, action: "approve" | "reject" | "suspend") {
    setError(null);
    const res = await fetch(`/api/v1/admin/drivers/${id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        reason: action === "reject" ? rejectReason : action === "suspend" ? "Suspended by admin" : undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Review failed");
      return;
    }
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Drivers</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Review documents before approval. Licence, PDP, ID, vehicle registration + vehicle required.
          </p>
        </div>
        <div className="flex gap-2">
          {(["PENDING", "ALL"] as const).map((f) => (
            <Button key={f} size="sm" variant={filter === f ? "primary" : "secondary"} onClick={() => setFilter(f)}>
              {f === "PENDING" ? `Pending (${drivers.filter((d) => d.status === "PENDING").length})` : "All"}
            </Button>
          ))}
        </div>
      </div>

      <Card className="p-4">
        <p className="text-sm font-medium text-ink">Reject reason (used on Reject)</p>
        <Input className="mt-2" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
      </Card>

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      {!visible.length ? (
        <Card className="p-6 text-center text-sm text-text-secondary">
          {filter === "PENDING" ? "No drivers waiting for approval." : "No drivers yet."}
        </Card>
      ) : null}

      {visible.map((d) => {
        const types = (d.documents || []).map((doc: { type: string }) => doc.type) as string[];
        const missing = missingRequiredDocTypes([...new Set(types)]);
        const hasVehicle = (d.vehicles || []).length > 0;
        const canApprove = missing.length === 0 && hasVehicle;
        const open = expanded === d.id;
        return (
          <Card key={d.id} className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-ink">{d.user.fullName}</p>
                <p className="text-sm text-text-secondary">
                  {d.status} · {d.user.email} {d.user.phone ? `· ${d.user.phone}` : ""}
                </p>
                <p className="text-xs text-text-muted">
                  {(d.vehicles || [])
                    .map((v: any) => `${v.colour} ${v.make} ${v.model} · ${v.plateNumber}`)
                    .join(" · ") || "No vehicle"}{" "}
                  · online {String(d.isOnline)}
                </p>
                {!canApprove && d.status === "PENDING" ? (
                  <p className="mt-1 text-xs text-warning">
                    Missing: {[...missing, !hasVehicle ? "VEHICLE" : null].filter(Boolean).join(", ")}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-mustard">Ready for approval checklist</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => setExpanded(open ? null : d.id)}>
                  {open ? "Hide docs" : "View docs"}
                </Button>
                <Button
                  size="sm"
                  onClick={() => review(d.id, "approve")}
                  disabled={d.status === "PENDING" && !canApprove}
                >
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
            {open ? (
              <div className="mt-4 space-y-2 border-t border-border pt-4">
                {(d.documents || []).length ? (
                  (d.documents || []).map((doc: any) => (
                    <div key={doc.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="text-ink">
                        {DOC_LABELS[doc.type] || doc.type} · {doc.status} · {doc.fileName}
                      </span>
                      {doc.storagePath?.startsWith("/") ? (
                        <a
                          href={doc.storagePath}
                          target="_blank"
                          rel="noreferrer"
                          className="mc-link"
                        >
                          Open file
                        </a>
                      ) : (
                        <span className="text-text-muted">No file URL</span>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-text-muted">No documents uploaded.</p>
                )}
              </div>
            ) : null}
          </Card>
        );
      })}
    </div>
  );
}
