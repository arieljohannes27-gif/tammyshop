"use client";

import { Navigation } from "lucide-react";
import { Button } from "@/components/ui";
import { Money } from "./Money";
import { JourneyLine } from "./JourneyLine";

/** DS3 Phase 2 — premium glanceable ride request. */
export function RequestCard({
  pickupAddress,
  dropoffAddress,
  youEarnCents,
  secondsLeft,
  pickupKmLabel,
  paymentLabel,
  mapsUrl,
  wazeUrl,
  onAccept,
  onDecline,
  acceptDisabled,
}: {
  pickupAddress: string;
  dropoffAddress: string;
  youEarnCents: number;
  secondsLeft: number;
  pickupKmLabel?: string | null;
  paymentLabel?: string | null;
  mapsUrl: string;
  wazeUrl: string;
  onAccept: () => void;
  onDecline: () => void;
  acceptDisabled?: boolean;
}) {
  const urgent = secondsLeft <= 10;

  return (
    <div className="rounded-[22px] border border-mustard/50 bg-paper p-5 shadow-[0_12px_40px_rgba(17,17,17,0.08)] ring-1 ring-mustard/25">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-muted">New request</p>
          <p className="mt-1 text-sm font-medium text-ink">
            {[pickupKmLabel, paymentLabel].filter(Boolean).join(" · ") || "Nearby rider"}
          </p>
        </div>
        <div
          className={`shrink-0 rounded-[16px] px-3.5 py-2 text-center ${
            urgent ? "bg-danger text-paper" : "bg-ink text-paper"
          }`}
        >
          <p className="font-display text-2xl font-bold tabular leading-none">{secondsLeft}</p>
          <p className="mt-0.5 text-[10px] opacity-75">sec left</p>
        </div>
      </div>

      <JourneyLine className="mt-4" from={pickupAddress} to={dropoffAddress} />

      <div className="mt-4 rounded-[18px] bg-mustard/25 px-4 py-3">
        <p className="text-xs font-medium text-ink/70">You earn</p>
        <Money cents={youEarnCents} size="lg" className="mt-0.5 block" />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <a href={mapsUrl} target="_blank" rel="noreferrer">
          <Button size="sm" variant="secondary">
            <Navigation className="h-4 w-4" /> Maps
          </Button>
        </a>
        <a href={wazeUrl} target="_blank" rel="noreferrer">
          <Button size="sm" variant="secondary">
            Waze
          </Button>
        </a>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button variant="secondary" size="lg" onClick={onDecline} disabled={secondsLeft <= 0}>
          Decline
        </Button>
        <Button size="lg" onClick={onAccept} disabled={secondsLeft <= 0 || acceptDisabled}>
          Accept
        </Button>
      </div>
    </div>
  );
}
