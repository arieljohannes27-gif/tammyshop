"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Label, Textarea } from "@/components/ui";
import { EmptyState } from "@/components/ds";

/** DS3 Phase 2 — report items left in the vehicle. */
export default function DriverLostPropertyPage() {
  const [trips, setTrips] = useState<{ id: string; dropoffAddress: string; paidAt?: string }[]>([]);
  const [tripId, setTripId] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/v1/driver/earnings")
      .then((r) => r.json())
      .then((d) => {
        const recent = (d.recent || []).slice(0, 20);
        setTrips(recent);
        if (recent[0]?.id) setTripId(recent[0].id);
      })
      .catch(() => undefined);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      const res = await fetch("/api/v1/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: "Lost property",
          body: description.trim(),
          tripId: tripId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit");
      setDescription("");
      setMsg("Report sent. Support will follow up.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <Link href="/driver/settings" className="text-sm text-text-secondary hover:text-ink">
          ← Profile
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold text-ink">Lost property</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Report something a rider left behind. Support will help return it.
        </p>
      </div>

      {!trips.length ? (
        <EmptyState
          title="No recent trips"
          detail="After you complete paid trips, you can link a lost-property report to one."
          actionLabel="Go to Drive"
          href="/driver"
        />
      ) : (
        <form onSubmit={submit} className="space-y-4 rounded-[22px] bg-paper p-5 shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
          <div>
            <Label htmlFor="trip">Related trip</Label>
            <select
              id="trip"
              className="mt-1 flex h-12 w-full rounded-[16px] border border-border bg-paper px-4 text-sm outline-none focus:border-map-blue focus:ring-2 focus:ring-map-blue/20"
              value={tripId}
              onChange={(e) => setTripId(e.target.value)}
            >
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.dropoffAddress}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="desc">What was left?</Label>
            <Textarea
              id="desc"
              className="mt-1"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Black backpack on the back seat"
              required
              minLength={3}
            />
          </div>
          {err ? <p className="text-sm text-danger">{err}</p> : null}
          {msg ? <p className="text-sm text-success">{msg}</p> : null}
          <Button type="submit" size="lg" className="w-full" disabled={busy || description.trim().length < 3}>
            {busy ? "Sending…" : "Send report"}
          </Button>
        </form>
      )}
    </div>
  );
}
