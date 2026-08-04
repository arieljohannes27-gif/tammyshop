"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, PageHeader, Skeleton } from "@/components/ui";

type CommunityRow = {
  id: string;
  name: string;
  slug: string;
  city: string;
  launchStatus: string;
  acceptingSignups: boolean;
  claimLabel: string | null;
  isPilot: boolean;
  displayOrder: number;
  services: Array<{ serviceType: string; isLive: boolean; label: string }>;
};

type LaunchSummary = {
  requiredRemaining: number;
  readyToPromote: boolean;
  metrics: { approvedDrivers: number; pendingDrivers: number; openTickets: number };
};

export default function AdminCommunitiesPage() {
  const [communities, setCommunities] = useState<CommunityRow[] | null>(null);
  const [launchById, setLaunchById] = useState<Record<string, LaunchSummary>>({});

  useEffect(() => {
    fetch("/api/v1/admin/communities")
      .then((r) => r.json())
      .then(async (d) => {
        const list: CommunityRow[] = d.communities || [];
        setCommunities(list);
        const entries = await Promise.all(
          list.map(async (c) => {
            try {
              const res = await fetch(`/api/v1/admin/communities/${c.id}/launch`);
              const body = await res.json();
              if (!res.ok) return [c.id, null] as const;
              return [
                c.id,
                {
                  requiredRemaining: body.readiness.requiredRemaining,
                  readyToPromote: body.readiness.readyToPromote,
                  metrics: {
                    approvedDrivers: body.readiness.metrics.approvedDrivers,
                    pendingDrivers: body.readiness.metrics.pendingDrivers,
                    openTickets: body.readiness.metrics.openTickets,
                  },
                } satisfies LaunchSummary,
              ] as const;
            } catch {
              return [c.id, null] as const;
            }
          }),
        );
        const map: Record<string, LaunchSummary> = {};
        for (const [id, summary] of entries) {
          if (summary) map[id] = summary;
        }
        setLaunchById(map);
      })
      .catch(() => setCommunities([]));
  }, []);

  if (!communities) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Communities"
        description="X1 areas + X2 city-launch checklist. LIVE accepts rides; READY needs checklist before promote."
      />

      <div className="space-y-3">
        {communities.map((c) => {
          const ride = c.services.find((s) => s.serviceType === "RIDE");
          const launch = launchById[c.id];
          return (
            <Card key={c.id} elevated className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-bold text-ink">{c.name}</p>
                  <p className="text-sm text-text-secondary">
                    {c.city} · {c.slug}
                    {c.claimLabel ? ` · ${c.claimLabel}` : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    c.launchStatus === "LIVE"
                      ? "bg-mustard/40 text-ink"
                      : c.launchStatus === "READY"
                        ? "bg-silver text-ink"
                        : "bg-silver text-text-muted"
                  }`}
                >
                  {c.launchStatus}
                  {c.isPilot ? " · PILOT" : ""}
                </span>
              </div>
              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-text-muted">Sign-ups</dt>
                  <dd className="font-medium text-ink">{c.acceptingSignups ? "Open" : "Closed"}</dd>
                </div>
                <div>
                  <dt className="text-text-muted">Ride</dt>
                  <dd className="font-medium text-ink">{ride?.isLive ? "Live" : "Not live"}</dd>
                </div>
                <div>
                  <dt className="text-text-muted">Supply</dt>
                  <dd className="font-medium tabular text-ink">
                    {launch
                      ? `${launch.metrics.approvedDrivers} approved · ${launch.metrics.pendingDrivers} pending`
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-text-muted">Checklist</dt>
                  <dd className="font-medium text-ink">
                    {launch
                      ? launch.requiredRemaining === 0
                        ? "Clear"
                        : `${launch.requiredRemaining} remaining`
                      : "—"}
                  </dd>
                </div>
              </dl>
              <div className="mt-4">
                <Link
                  href={`/admin/communities/${c.id}`}
                  className="text-sm font-semibold text-ink underline-offset-2 hover:underline"
                >
                  Open launch checklist →
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
