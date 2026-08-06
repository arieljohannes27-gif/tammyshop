"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Card, Skeleton } from "@/components/ui";
import { StatusChip } from "@/components/ds";

export default function DriverAcademyPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/driver/academy")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Failed");
        setData(d);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed"));
  }, []);

  if (error) {
    return <p className="text-sm text-danger">{error}</p>;
  }
  if (!data) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Driver Academy</h1>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">{data.headline}</p>
        <p className="mt-2 text-sm font-medium text-ink">
          {data.completedCount}/{data.totalCount} courses complete
        </p>
      </div>

      {data.badges?.length ? (
        <div className="flex flex-wrap gap-2">
          {data.badges.map((b: { id: string; label: string }) => (
            <StatusChip key={b.id} tone="live">
              {b.label}
            </StatusChip>
          ))}
        </div>
      ) : (
        <p className="text-sm text-text-muted">No badges yet — finish a course to earn your first.</p>
      )}

      <div className="space-y-3">
        {data.modules.map((m: any) => (
          <Card key={m.id} elevated className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-semibold text-ink">{m.title}</p>
                <p className="mt-1 text-sm text-text-secondary">{m.subtitle}</p>
                <p className="mt-2 text-xs text-text-muted">{m.earnMoreHint}</p>
              </div>
              {m.completed ? <StatusChip tone="success">Done</StatusChip> : null}
            </div>
            <Link href={`/driver/academy/${m.id}`} className="mt-4 block">
              <Button className="w-full" variant={m.completed ? "secondary" : "primary"}>
                {m.completed ? "Review course" : "Start course"}
              </Button>
            </Link>
          </Card>
        ))}
      </div>

      <p className="text-center text-xs text-text-muted">
        Documents & Help live under{" "}
        <Link href="/driver/settings" className="mc-link">
          Profile
        </Link>
        .
      </p>
    </div>
  );
}
