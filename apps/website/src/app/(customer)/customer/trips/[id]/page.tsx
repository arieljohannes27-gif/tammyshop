"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { RiderTripLive } from "@/components/cab/RiderTripLive";
import { CANCEL_REASONS_RIDER, riderStatusCopy } from "@/lib/trip-copy";

function vehicleLabel(vehicle: {
  make?: string | null;
  model?: string | null;
  colour?: string | null;
  plateNumber?: string | null;
} | null) {
  if (!vehicle) return null;
  const parts = [vehicle.colour, vehicle.make, vehicle.model].filter(Boolean);
  const desc = parts.length ? parts.join(" ") : "Vehicle";
  return vehicle.plateNumber ? `${desc} · ${vehicle.plateNumber}` : desc;
}

function CustomerTripInner() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const paidParam = searchParams.get("paid");
  const [trip, setTrip] = useState<any>(null);
  const [etaMinutes, setEtaMinutes] = useState<number | null>(null);
  const [emergency, setEmergency] = useState<{ name: string | null; phone: string | null } | null>(
    null,
  );
  const [msg, setMsg] = useState("");
  const [stars, setStars] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS_RIDER[0]);
  const [copied, setCopied] = useState(false);
  const [rated, setRated] = useState(false);
  const [paying, setPaying] = useState(false);
  const [safeJourney, setSafeJourney] = useState<{
    product: string;
    disclaimer: string;
  } | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/v1/trips/${id}`);
    const data = await res.json();
    if (res.ok) {
      setTrip(data.trip);
      setEtaMinutes(typeof data.etaMinutes === "number" ? data.etaMinutes : null);
      if (data.emergency) setEmergency(data.emergency);
      if (data.safeJourney) setSafeJourney(data.safeJourney);
    }
  }, [id]);

  useEffect(() => {
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    if (paidParam === "1") {
      setInfo("If you paid by card, we’re confirming it now — this page updates automatically.");
    } else if (paidParam === "0") {
      setInfo("Card checkout was cancelled. You can try again below.");
    }
  }, [paidParam]);

  const copy = useMemo(
    () => riderStatusCopy(trip?.status || "SEARCHING", trip?.driver?.user?.fullName),
    [trip?.status, trip?.driver?.user?.fullName],
  );

  async function payCash() {
    setError(null);
    const res = await fetch("/api/v1/payments/cash/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tripId: id }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error);
      return;
    }
    load();
  }

  async function payCard() {
    setError(null);
    setPaying(true);
    try {
      const res = await fetch("/api/v1/payments/card/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not start card payment");
        return;
      }
      if (data.simulated) {
        setInfo("Development mode: payment simulated. Not used in production.");
        load();
        return;
      }
      if (!data.checkout?.action || !data.checkout?.fields) {
        setError("Card checkout unavailable. Try again or pay cash.");
        return;
      }
      const form = document.createElement("form");
      form.method = "POST";
      form.action = data.checkout.action;
      Object.entries(data.checkout.fields).forEach(([k, v]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = k;
        input.value = String(v);
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
    } finally {
      setPaying(false);
    }
  }

  async function sendMessage() {
    if (!msg.trim()) return;
    await fetch(`/api/v1/trips/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: msg }),
    });
    setMsg("");
    load();
  }

  async function rate() {
    const res = await fetch(`/api/v1/trips/${id}/ratings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stars }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Could not submit rating");
      return;
    }
    setRated(true);
    load();
  }

  async function cancel() {
    const res = await fetch(`/api/v1/trips/${id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel", reason: cancelReason }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Could not cancel");
      return;
    }
    setCancelOpen(false);
    load();
  }

  async function shareTrip() {
    const url = `${window.location.origin}/share/${trip.shareToken}`;
    const driverName = trip.driver?.user?.fullName;
    const vehicle = vehicleLabel(trip.vehicle);
    const text = [
      `SafeJourney™ — I'm on a MitchellsCAB ride.`,
      `To: ${trip.dropoffAddress}`,
      `From: ${trip.pickupAddress}`,
      driverName ? `Driver: ${driverName}` : null,
      trip.vehicle ? `Vehicle: ${vehicle}` : null,
      `Live track (no login): ${url}`,
    ]
      .filter(Boolean)
      .join("\n");

    if (navigator.share) {
      await navigator.share({ title: "SafeJourney™ — MitchellsCAB trip", text, url });
      return;
    }
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!trip) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  const driverPhone = trip.driver?.user?.phone || null;
  const canCancel =
    !["COMPLETED", "PAID", "RATED", "FAILED_PAYMENT"].includes(trip.status) &&
    !String(trip.status).startsWith("CANCELLED");
  const driverPoint =
    trip.driver?.lastLat != null ? { lat: trip.driver.lastLat, lng: trip.driver.lastLng } : null;
  const needsPay = trip.status === "COMPLETED" || trip.status === "FAILED_PAYMENT";
  const canRate = trip.status === "PAID" && !rated;
  const timedOut = trip.status === "CANCELLED_TIMEOUT";

  const passengerNote =
    trip.bookedForOther && trip.passengerName
      ? `Passenger: ${trip.passengerName}${trip.passengerIsChild ? " (child)" : ""}`
      : null;

  return (
    <RiderTripLive
      status={trip.status}
      title={copy.title}
      detail={copy.detail}
      fareCents={trip.fareCents}
      paymentMethod={trip.paymentMethod}
      pickupAddress={trip.pickupAddress}
      dropoffAddress={trip.dropoffAddress}
      pickup={{ lat: trip.pickupLat, lng: trip.pickupLng }}
      dropoff={{ lat: trip.dropoffLat, lng: trip.dropoffLng }}
      driver={driverPoint}
      etaMinutes={etaMinutes}
      driverName={trip.driver?.user?.fullName || null}
      driverPhone={driverPhone}
      driverPhotoUrl={trip.driver?.user?.avatarUrl || null}
      driverRating={trip.driver?.ratingAvg != null ? Number(trip.driver.ratingAvg) : null}
      driverBadges={(trip.driver?.badges || []).map((b: { badgeId: string; label: string }) => ({
        id: b.badgeId,
        label: b.label,
      }))}
      vehicleLabel={vehicleLabel(trip.vehicle)}
      verified={Boolean(trip.driver)}
      passengerNote={passengerNote}
      emergencyName={emergency?.name || null}
      emergencyPhone={emergency?.phone || null}
      messages={(trip.messages || []).map((m: any) => ({
        id: m.id,
        body: m.body,
        senderName: m.sender?.fullName || "User",
      }))}
      msg={msg}
      onMsgChange={setMsg}
      onSendMessage={sendMessage}
      onShare={shareTrip}
      copied={copied}
      canCancel={canCancel}
      cancelOpen={cancelOpen}
      cancelReason={cancelReason}
      onCancelOpen={setCancelOpen}
      onCancelReason={setCancelReason}
      onCancel={cancel}
      needsPay={needsPay}
      canRate={canRate}
      rated={rated}
      stars={stars}
      onStars={setStars}
      onRate={rate}
      onPayCash={payCash}
      onPayCard={payCard}
      paying={paying}
      timedOut={timedOut}
      info={info}
      error={error}
      disclaimer={safeJourney?.disclaimer || null}
    />
  );
}

export default function CustomerTripPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      }
    >
      <CustomerTripInner />
    </Suspense>
  );
}
