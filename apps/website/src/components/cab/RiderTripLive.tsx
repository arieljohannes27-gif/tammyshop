"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Star } from "lucide-react";
import { RideMap } from "@/components/cab/RideMap";
import { Button, Input } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";
import { CANCEL_REASONS_RIDER } from "@/lib/trip-copy";

type Point = { lat: number; lng: number };

export type RiderTripLiveProps = {
  status: string;
  title: string;
  detail: string;
  fareCents: number;
  paymentMethod: string;
  pickupAddress: string;
  dropoffAddress: string;
  pickup: Point;
  dropoff: Point;
  driver: Point | null;
  etaMinutes: number | null;
  driverName: string | null;
  driverPhone: string | null;
  driverPhotoUrl: string | null;
  driverRating: number | null;
  driverBadges?: { id: string; label: string }[];
  vehicleLabel: string | null;
  verified?: boolean;
  passengerNote?: string | null;
  emergencyName: string | null;
  emergencyPhone: string | null;
  messages: { id: string; body: string; senderName: string }[];
  msg: string;
  onMsgChange: (v: string) => void;
  onSendMessage: () => void;
  onShare: () => void;
  copied: boolean;
  canCancel: boolean;
  cancelOpen: boolean;
  cancelReason: string;
  onCancelOpen: (open: boolean) => void;
  onCancelReason: (r: string) => void;
  onCancel: () => void;
  needsPay: boolean;
  canRate: boolean;
  rated: boolean;
  stars: number;
  onStars: (n: number) => void;
  onRate: () => void;
  onPayCash: () => void;
  onPayCard: () => void;
  paying: boolean;
  timedOut: boolean;
  info: string | null;
  error: string | null;
  disclaimer?: string | null;
};

const TIMELINE = [
  { id: "booked", label: "Booked" },
  { id: "assigned", label: "Assigned" },
  { id: "enroute", label: "En route" },
  { id: "arrive", label: "Arrive" },
] as const;

function timelineIndex(status: string): { doneThrough: number; live: number } {
  if (status === "SEARCHING") return { doneThrough: 0, live: 0 };
  if (status === "ACCEPTED") return { doneThrough: 1, live: 1 };
  if (status === "DRIVER_EN_ROUTE") return { doneThrough: 2, live: 2 };
  if (["DRIVER_ARRIVED", "IN_PROGRESS"].includes(status)) return { doneThrough: 3, live: 3 };
  if (
    ["COMPLETED", "PAID", "RATED", "FAILED_PAYMENT"].includes(status) ||
    status.startsWith("CANCELLED")
  ) {
    return { doneThrough: 3, live: -1 };
  }
  return { doneThrough: 0, live: 0 };
}

function initials(name: string | null) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "?";
}

function ActionTile({
  label,
  children,
  danger = false,
  onClick,
  href,
  disabled,
}: {
  label: string;
  children: React.ReactNode;
  danger?: boolean;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
}) {
  const className = `flex flex-col items-center gap-1 rounded-2xl px-2 py-2.5 text-center transition ${
    danger ? "bg-ink text-paper" : "bg-silver text-ink"
  } ${disabled ? "opacity-40 pointer-events-none" : "active:scale-[0.98]"}`;

  const inner = (
    <>
      {children}
      <span className="text-[10px] font-semibold leading-none">{label}</span>
    </>
  );

  if (href?.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {inner}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={className}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className={className} onClick={onClick} disabled={disabled}>
      {inner}
    </button>
  );
}

/**
 * B7 — Map-first rider trip chrome (visual SoT = PhoneMockup).
 */
export function RiderTripLive(props: RiderTripLiveProps) {
  const [chatOpen, setChatOpen] = useState(false);
  const tl = timelineIndex(props.status);
  const payLabel = props.paymentMethod === "CASH" ? "cash" : "card";
  const firstName = props.driverName?.split(" ")[0] || null;

  const etaLabel =
    props.etaMinutes == null
      ? null
      : props.etaMinutes === 0
        ? "Now"
        : String(props.etaMinutes);

  const sosHref = props.emergencyPhone
    ? `tel:${props.emergencyPhone}`
    : "/customer/favourites";

  return (
    <div className="relative -mx-4 -my-6 min-h-[calc(100dvh-9.5rem)] overflow-hidden bg-[#e8eef4] sm:-mx-5 sm:-my-8 sm:min-h-[calc(100dvh-10rem)]">
      {/* Map stage */}
      <div className="absolute inset-0">
        <RideMap
          pickup={props.pickup}
          dropoff={props.dropoff}
          driver={props.driver}
          fill
          bare
          height={640}
          className="h-full w-full"
        />
      </div>

      {/* Top overlays */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-3 sm:p-4">
        {etaLabel ? (
          <div className="pointer-events-auto rounded-2xl bg-white/95 px-3 py-2 shadow-[0_8px_24px_rgba(17,17,17,0.12)] backdrop-blur">
            <p className="font-display text-xl font-extrabold leading-none tabular text-ink">{etaLabel}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-text-secondary">
              {props.etaMinutes === 0 ? "at pickup" : "min"}
            </p>
          </div>
        ) : (
          <div />
        )}
        <div className="pointer-events-auto rounded-full bg-ink px-3 py-1.5 text-[11px] font-semibold tracking-wide text-paper shadow-md">
          <span className="mr-1.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#2D9CFF]" />
          SafeJourney™
        </div>
      </div>

      {/* Bottom sheet */}
      <div className="absolute inset-x-0 bottom-0 z-20 max-h-[72%] overflow-y-auto rounded-t-[28px] bg-white px-4 pb-6 pt-3 shadow-[0_-16px_48px_rgba(17,17,17,0.14)] sm:px-5">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-ink sm:text-xl">
              {props.title}
            </p>
            <p className="mt-1 text-sm text-text-secondary">{props.detail}</p>
            {props.passengerNote ? (
              <p className="mt-1 text-xs text-text-muted">{props.passengerNote}</p>
            ) : null}
          </div>
          <div className="shrink-0 rounded-xl bg-silver px-3 py-2 text-right">
            <p className="font-display text-base font-bold tabular text-ink">
              {formatCurrency(props.fareCents)}
            </p>
            <p className="text-[11px] text-text-muted">{payLabel}</p>
          </div>
        </div>

        {/* Route */}
        <div className="mt-4 flex gap-3 rounded-2xl bg-silver/90 px-3.5 py-3">
          <div className="flex flex-col items-center pt-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2D9CFF]" />
            <span className="my-1 w-px flex-1 bg-border" />
            <span className="h-2.5 w-2.5 rounded-sm bg-ink" />
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-xs font-semibold text-ink">Pick up</p>
              <p className="truncate text-sm text-text-secondary">{props.pickupAddress}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-ink">Drop off</p>
              <p className="truncate text-sm text-text-secondary">{props.dropoffAddress}</p>
            </div>
          </div>
        </div>

        {/* Driver */}
        {props.driverName ? (
          <div className="mt-4 flex items-center gap-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-[#f5d76e] via-mustard to-[#c9920a] ring-2 ring-mustard/50">
              {props.driverPhotoUrl ? (
                <Image
                  src={props.driverPhotoUrl}
                  alt={props.driverName}
                  fill
                  sizes="56px"
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-ink">
                  {initials(props.driverName)}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-display text-base font-bold text-ink">
                  {firstName}
                  {props.driverName.includes(" ") ? ` ${props.driverName.split(" ").slice(-1)[0]?.[0]}.` : ""}
                </p>
                {props.driverRating != null ? (
                  <span className="text-xs font-semibold text-ink">
                    ★ {Number(props.driverRating).toFixed(1)}
                  </span>
                ) : null}
              </div>
              {props.vehicleLabel ? (
                <p className="truncate text-sm text-text-secondary">{props.vehicleLabel}</p>
              ) : null}
              {props.driverBadges && props.driverBadges.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {props.driverBadges.map((b) => (
                    <span
                      key={b.id}
                      className="rounded-full bg-mustard/30 px-2 py-0.5 text-[10px] font-semibold text-ink"
                    >
                      {b.label}
                    </span>
                  ))}
                </div>
              ) : null}
              {props.verified ? (
                <p className="mt-0.5 text-xs font-medium text-[#2D9CFF]">Verified driver</p>
              ) : null}
            </div>
          </div>
        ) : props.status === "SEARCHING" ? (
          <div className="mt-4 rounded-2xl bg-silver/90 px-3.5 py-3">
            <p className="text-sm text-text-secondary">Looking for a nearby driver…</p>
            <p className="mt-1 text-xs text-text-muted">
              Keep this screen open — drivers who go online will get your request.
            </p>
          </div>
        ) : null}

        {/* Journey Timeline */}
        {!String(props.status).startsWith("CANCELLED") ? (
          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Journey Timeline™
            </p>
            <div className="mt-2 flex gap-1.5">
              {TIMELINE.map((step, i) => {
                const done = i <= tl.doneThrough;
                const live = i === tl.live;
                return (
                  <div key={step.id} className="min-w-0 flex-1 text-center">
                    <div
                      className={`mx-auto h-1.5 w-full rounded-full ${
                        live ? "bg-[#2D9CFF]" : done ? "bg-mustard" : "bg-border"
                      }`}
                    />
                    <p
                      className={`mt-1.5 truncate text-[10px] font-medium ${
                        live ? "text-[#2D9CFF]" : done ? "text-ink" : "text-text-muted"
                      }`}
                    >
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Actions */}
        <div className="mt-4 grid grid-cols-4 gap-2">
          <ActionTile
            label="Call"
            href={props.driverPhone ? `tel:${props.driverPhone}` : undefined}
            disabled={!props.driverPhone}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M7 3h3l1.5 4-2 1.5a12 12 0 0 0 5 5L16 12l4 1.5V17a2 2 0 0 1-2 2A14 14 0 0 1 5 5a2 2 0 0 1 2-2z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          </ActionTile>
          <ActionTile
            label="Chat"
            onClick={() => setChatOpen((v) => !v)}
            disabled={!props.driverName}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3v-3.5A2.5 2.5 0 0 1 5 13.5v-7z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          </ActionTile>
          <ActionTile label={props.copied ? "Copied" : "Share"} onClick={props.onShare}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="18" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="6" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="18" cy="19" r="2.5" stroke="currentColor" strokeWidth="1.8" />
              <path d="M8.3 10.8l7.4-4.2M8.3 13.2l7.4 4.2" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </ActionTile>
          <ActionTile label="SOS" danger href={sosHref}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M12 3l9 16H3L12 3z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M12 10v4M12 16.5v.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </ActionTile>
        </div>
        <p className="mt-2 text-center text-[11px] text-text-muted">
          {props.emergencyPhone
            ? `Share Journey · Emergency · ${props.emergencyName || "trusted contact"}`
            : "Share Journey · Add a trusted contact in Places"}
        </p>

        {/* Chat panel */}
        {chatOpen && props.driverName ? (
          <div className="mt-4 rounded-2xl border border-border p-3">
            <p className="font-display text-sm font-semibold text-ink">Chat with {firstName}</p>
            <div className="mt-2 max-h-36 space-y-2 overflow-y-auto">
              {props.messages.map((m) => (
                <div key={m.id} className="rounded-xl bg-silver px-3 py-2 text-sm">
                  <span className="text-text-muted">{m.senderName}: </span>
                  {m.body}
                </div>
              ))}
              {!props.messages.length ? (
                <p className="text-sm text-text-muted">Say hello to your driver.</p>
              ) : null}
            </div>
            <div className="mt-2 flex gap-2">
              <Input
                value={props.msg}
                onChange={(e) => props.onMsgChange(e.target.value)}
                placeholder="Message…"
              />
              <Button onClick={props.onSendMessage}>Send</Button>
            </div>
          </div>
        ) : null}

        {props.info ? <p className="mt-3 text-sm text-success">{props.info}</p> : null}
        {props.error ? <p className="mt-3 text-sm text-danger">{props.error}</p> : null}

        {props.timedOut ? (
          <Link href="/customer" className="mt-4 block">
            <Button className="w-full" size="lg">
              Book again
            </Button>
          </Link>
        ) : null}

        {props.needsPay && props.paymentMethod === "CASH" ? (
          <Button className="mt-4 w-full" size="lg" onClick={props.onPayCash}>
            Confirm cash paid
          </Button>
        ) : null}
        {props.needsPay && (props.paymentMethod === "CARD" || props.paymentMethod === "PAYFAST") ? (
          <div className="mt-4 space-y-2">
            <Button className="w-full" size="lg" onClick={props.onPayCard} disabled={props.paying}>
              {props.paying
                ? "Opening checkout…"
                : props.status === "FAILED_PAYMENT"
                  ? "Try card again"
                  : "Pay with card"}
            </Button>
            <Button className="w-full" size="lg" variant="secondary" onClick={props.onPayCash}>
              Pay with cash instead
            </Button>
          </div>
        ) : null}

        {props.canRate ? (
          <div className="mt-4 rounded-2xl bg-silver p-4">
            <p className="font-display font-semibold text-ink">How was your ride?</p>
            <div className="mt-3 flex gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => props.onStars(s)}
                  className="p-1"
                  aria-label={`${s} stars`}
                >
                  <Star
                    className={`h-7 w-7 ${s <= props.stars ? "fill-mustard text-mustard" : "text-border"}`}
                    strokeWidth={1.5}
                  />
                </button>
              ))}
            </div>
            <Button className="mt-3" onClick={props.onRate}>
              Submit rating
            </Button>
          </div>
        ) : null}

        {props.status === "RATED" || props.rated ? (
          <p className="mt-4 text-sm text-text-secondary">Thanks for your feedback.</p>
        ) : null}

        {props.canCancel ? (
          <div className="mt-4">
            {!props.cancelOpen ? (
              <Button variant="ghost" className="text-danger" onClick={() => props.onCancelOpen(true)}>
                Cancel ride
              </Button>
            ) : (
              <div className="space-y-3 rounded-2xl border border-border p-4">
                <p className="text-sm font-medium text-ink">Why are you cancelling?</p>
                <div className="space-y-2">
                  {CANCEL_REASONS_RIDER.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => props.onCancelReason(reason)}
                      className={`w-full rounded-[14px] px-3 py-2.5 text-left text-sm ${
                        props.cancelReason === reason
                          ? "bg-mustard/30 text-ink"
                          : "bg-silver text-text-secondary"
                      }`}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={() => props.onCancelOpen(false)}
                  >
                    Keep ride
                  </Button>
                  <Button className="flex-1" variant="danger" onClick={props.onCancel}>
                    Confirm cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : null}

        {props.disclaimer ? (
          <p className="mt-5 text-center text-[11px] leading-relaxed text-text-muted">
            {props.disclaimer}
          </p>
        ) : null}

        <p className="mt-3 text-center text-sm text-text-muted">
          Need help?{" "}
          <Link href="/customer/support" className="mc-link">
            Contact support
          </Link>
        </p>
      </div>
    </div>
  );
}
