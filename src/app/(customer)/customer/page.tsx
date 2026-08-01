"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Input, Label } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";

type Community = { id: string; name: string; centerLat: number; centerLng: number };

export default function CustomerBookPage() {
  const router = useRouter();
  const [community, setCommunity] = useState<Community | null>(null);
  const [pickupAddress, setPickupAddress] = useState("AZ Berman Drive, Mitchells Plain");
  const [dropoffAddress, setDropoffAddress] = useState("Town Centre, Mitchells Plain");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "PAYFAST">("CASH");
  const [promoCode, setPromoCode] = useState("");
  const [quote, setQuote] = useState<{
    estimatedFareCents: number;
    distanceMeters: number;
    durationSeconds: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/v1/communities")
      .then((r) => r.json())
      .then((d) => setCommunity(d.communities?.[0] || null));
  }, []);

  async function getQuote() {
    if (!community) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/pricing/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          communityId: community.id,
          pickup: {
            lat: community.centerLat,
            lng: community.centerLng,
            address: pickupAddress,
          },
          dropoff: {
            lat: community.centerLat + 0.012,
            lng: community.centerLng + 0.01,
            address: dropoffAddress,
          },
          promoCode: promoCode || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Quote failed");
      setQuote(data.quote);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function requestRide() {
    if (!community || !quote) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/trips/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          communityId: community.id,
          paymentMethod,
          pickup: {
            lat: community.centerLat,
            lng: community.centerLng,
            address: pickupAddress,
          },
          dropoff: {
            lat: community.centerLat + 0.012,
            lng: community.centerLng + 0.01,
            address: dropoffAddress,
          },
          promoCode: promoCode || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      router.push(`/customer/trips/${data.trip.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <h2 className="text-xl font-semibold text-white">Where to?</h2>
        <p className="mt-1 text-sm text-text-secondary">
          {community ? community.name : "Loading service area…"}
        </p>
        <div className="mt-4 space-y-3">
          <div>
            <Label>Pickup</Label>
            <Input className="mt-1" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} />
          </div>
          <div>
            <Label>Drop-off</Label>
            <Input className="mt-1" value={dropoffAddress} onChange={(e) => setDropoffAddress(e.target.value)} />
          </div>
          <div>
            <Label>Promo code</Label>
            <Input className="mt-1" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder="PLAIN10" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(["CASH", "PAYFAST"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPaymentMethod(m)}
                className={`rounded-xl border px-3 py-3 text-sm font-medium ${
                  paymentMethod === m ? "border-primary bg-primary/20" : "border-border"
                }`}
              >
                {m === "CASH" ? "Cash" : "PayFast"}
              </button>
            ))}
          </div>
        </div>
        {quote && (
          <div className="mt-4 rounded-xl bg-bg p-4">
            <p className="text-2xl font-bold text-white">{formatCurrency(quote.estimatedFareCents)}</p>
            <p className="text-sm text-text-secondary">
              {(quote.distanceMeters / 1000).toFixed(1)} km · {Math.round(quote.durationSeconds / 60)} min
            </p>
          </div>
        )}
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        <div className="mt-4 flex flex-col gap-2">
          <Button size="lg" className="w-full" onClick={getQuote} disabled={loading || !community}>
            Get fare estimate
          </Button>
          <Button
            size="lg"
            className="w-full"
            variant="accent"
            onClick={requestRide}
            disabled={loading || !quote}
          >
            Request ride
          </Button>
        </div>
      </Card>
      <div className="h-48 overflow-hidden rounded-2xl border border-border bg-surface">
        <iframe
          title="Map"
          className="h-full w-full opacity-80"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://maps.google.com/maps?q=${community?.centerLat || -34.05},${community?.centerLng || 18.62}&z=13&output=embed`}
        />
      </div>
    </div>
  );
}
