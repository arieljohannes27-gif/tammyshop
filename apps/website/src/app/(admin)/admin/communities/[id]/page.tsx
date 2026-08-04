"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button, Card, PageHeader, Skeleton } from "@/components/ui";

type CheckItem = {
  key: string;
  category: string;
  label: string;
  description: string;
  mode: "auto" | "manual";
  required: boolean;
  status: string;
  pass: boolean;
  detail: string;
  note: string | null;
};

type Readiness = {
  communityId: string;
  name: string;
  slug: string;
  launchStatus: string;
  acceptingSignups: boolean;
  claimLabel: string | null;
  isPilot: boolean;
  metrics: {
    approvedDrivers: number;
    pendingDrivers: number;
    onlineDrivers: number;
    openTickets: number;
    activeTrips: number;
    completedTrips: number;
    hasFarePolicy: boolean;
    hasRideOffering: boolean;
    rideIsLive: boolean;
  };
  checks: CheckItem[];
  requiredRemaining: number;
  readyToPromote: boolean;
};

const CATEGORY_LABEL: Record<string, string> = {
  config: "Config",
  supply: "Supply",
  verification: "Verification",
  support: "Support",
  claims: "Claims language",
};

export default function AdminCommunityLaunchPage() {
  const params = useParams();
  const id = String(params.id || "");
  const [readiness, setReadiness] = useState<Readiness | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    if (!id) return;
    fetch(`/api/v1/admin/communities/${id}/launch`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Failed");
        setReadiness(d.readiness);
        setError(null);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed"));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function setManual(itemKey: string, status: "PENDING" | "DONE" | "WAIVED") {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/communities/${id}/launch`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemKey, status }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Update failed");
      setReadiness(d.readiness);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function promote(asPilot: boolean) {
    const label = asPilot
      ? "Promote this community to LIVE as a pilot?"
      : "Promote this community to full LIVE (not pilot)?";
    if (!confirm(label)) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/communities/${id}/launch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pilot: asPilot }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Promote failed");
      setReadiness(d.readiness);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  if (!readiness && !error) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!readiness) {
    return (
      <div className="space-y-4">
        <PageHeader title="Launch checklist" description={error || "Not found"} />
        <Link href="/admin/communities" className="text-sm font-medium text-ink underline">
          Back to communities
        </Link>
      </div>
    );
  }

  const byCategory = readiness.checks.reduce<Record<string, CheckItem[]>>((acc, c) => {
    (acc[c.category] ||= []).push(c);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader
          title={`${readiness.name} — launch`}
          description="X2 city-launch checklist: supply, verification, support, claims."
        />
        <Link href="/admin/communities" className="text-sm font-medium text-text-secondary hover:text-ink">
          ← Communities
        </Link>
      </div>

      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>
      ) : null}

      <Card elevated className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-display text-lg font-bold text-ink">{readiness.name}</p>
            <p className="text-sm text-text-secondary">
              {readiness.slug} · {readiness.launchStatus}
              {readiness.isPilot ? " · PILOT" : ""}
              {readiness.claimLabel ? ` · ${readiness.claimLabel}` : ""}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              readiness.requiredRemaining === 0 ? "bg-mustard/40 text-ink" : "bg-silver text-text-secondary"
            }`}
          >
            {readiness.requiredRemaining === 0
              ? "Required checks clear"
              : `${readiness.requiredRemaining} required remaining`}
          </span>
        </div>

        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
          {(
            [
              ["Approved", readiness.metrics.approvedDrivers],
              ["Pending", readiness.metrics.pendingDrivers],
              ["Online", readiness.metrics.onlineDrivers],
              ["Open tickets", readiness.metrics.openTickets],
              ["Active trips", readiness.metrics.activeTrips],
              ["Completed", readiness.metrics.completedTrips],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dt className="text-text-muted">{label}</dt>
              <dd className="font-medium tabular text-ink">{value}</dd>
            </div>
          ))}
        </dl>

        {readiness.launchStatus === "READY" ? (
          <div className="mt-5 flex flex-wrap gap-2">
            <Button onClick={() => promote(true)} disabled={busy || !readiness.readyToPromote}>
              {readiness.readyToPromote ? "Promote as pilot (X3)" : "Checklist incomplete"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => promote(false)}
              disabled={busy || !readiness.readyToPromote}
            >
              Promote full LIVE
            </Button>
          </div>
        ) : null}
      </Card>

      {Object.entries(byCategory).map(([cat, items]) => (
        <div key={cat} className="space-y-2">
          <h3 className="font-display text-sm font-bold uppercase tracking-wide text-text-muted">
            {CATEGORY_LABEL[cat] || cat}
          </h3>
          {items.map((item) => (
            <Card key={item.key} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ink">
                    {item.pass ? "✓" : "○"} {item.label}
                    {item.required ? (
                      <span className="ml-2 text-xs font-normal text-text-muted">required</span>
                    ) : (
                      <span className="ml-2 text-xs font-normal text-text-muted">soft</span>
                    )}
                  </p>
                  <p className="mt-0.5 text-sm text-text-secondary">{item.description}</p>
                  <p className="mt-1 text-xs text-text-muted">
                    {item.mode === "auto" ? "Auto · " : "Manual · "}
                    {item.detail}
                  </p>
                </div>
                {item.mode === "manual" ? (
                  <div className="flex flex-wrap gap-2">
                    {(["PENDING", "DONE", "WAIVED"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={busy || item.status === s}
                        onClick={() => setManual(item.key, s)}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                          item.status === s
                            ? "bg-mustard text-ink"
                            : "bg-silver text-text-secondary hover:text-ink"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      item.pass ? "bg-mustard/40 text-ink" : "bg-silver text-text-muted"
                    }`}
                  >
                    {item.pass ? "PASS" : "FAIL"}
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      ))}
    </div>
  );
}
