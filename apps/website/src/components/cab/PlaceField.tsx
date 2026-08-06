"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { Input, Label } from "@/components/ui";

export type SelectedPlace = {
  id: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
};

type PlaceFieldProps = {
  label?: string;
  value: SelectedPlace | null;
  onChange: (place: SelectedPlace | null) => void;
  placeholder?: string;
  bias?: { lat: number; lng: number } | null;
  /** Extra rows under search (recents / saved) when query empty */
  shortcuts?: SelectedPlace[];
  autoFocus?: boolean;
  /** DS3 Phase 1 — large destination field */
  size?: "md" | "lg";
};

export function PlaceField({
  label,
  value,
  onChange,
  placeholder,
  bias,
  shortcuts = [],
  autoFocus,
  size = "md",
}: PlaceFieldProps) {
  const [query, setQuery] = useState(value?.address || "");
  const [results, setResults] = useState<SelectedPlace[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const sessionToken = useId().replace(/:/g, "");

  useEffect(() => {
    setQuery(value?.address || "");
  }, [value?.address]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          q: query,
          sessionToken,
        });
        if (bias) {
          params.set("biasLat", String(bias.lat));
          params.set("biasLng", String(bias.lng));
        }
        const res = await fetch(`/api/v1/places/autocomplete?${params}`);
        const data = await res.json();
        setResults(data.places || []);
      } finally {
        setLoading(false);
      }
    }, 120);
    return () => clearTimeout(t);
  }, [query, open, bias?.lat, bias?.lng, sessionToken]);

  async function pick(place: SelectedPlace) {
    if (place.lat && place.lng) {
      onChange(place);
      setQuery(place.address);
      setOpen(false);
      return;
    }
    const res = await fetch("/api/v1/places/autocomplete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ placeId: place.id }),
    });
    const data = await res.json();
    if (data.place) {
      onChange(data.place);
      setQuery(data.place.address);
      setOpen(false);
    }
  }

  const showShortcuts = open && !query.trim() && shortcuts.length > 0;
  const list = results;

  return (
    <div ref={boxRef} className="relative">
      {label ? <Label>{label}</Label> : null}
      <div className={`relative ${label ? "mt-1" : ""}`}>
        <MapPin
          className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-map-blue ${
            size === "lg" ? "h-5 w-5" : "h-4 w-4"
          }`}
          strokeWidth={1.75}
        />
        <Input
          className={`pl-10 ${size === "lg" ? "h-14 text-[15px]" : ""}`}
          value={query}
          placeholder={placeholder}
          autoFocus={autoFocus}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            onChange(null);
            setOpen(true);
          }}
        />
      </div>
      {open ? (
        <div className="absolute z-30 mt-2 max-h-72 w-full overflow-y-auto rounded-[16px] border border-border bg-paper shadow-[0_18px_50px_rgba(17,17,17,0.12)]">
          {loading ? <p className="px-4 py-3 text-sm text-text-muted">Searching…</p> : null}
          {showShortcuts ? (
            <div className="border-b border-border py-1">
              <p className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Recent & saved
              </p>
              {shortcuts.map((place) => (
                <button
                  key={`s-${place.id}`}
                  type="button"
                  className="flex w-full flex-col items-start px-4 py-2.5 text-left hover:bg-silver"
                  onClick={() => pick(place)}
                >
                  <span className="text-sm font-medium text-ink">{place.label}</span>
                  <span className="text-xs text-text-secondary">{place.address}</span>
                </button>
              ))}
            </div>
          ) : null}
          {!loading && !list.length && query.trim() ? (
            <p className="px-4 py-3 text-sm text-text-muted">No places found</p>
          ) : null}
          {list.map((place) => (
            <button
              key={place.id}
              type="button"
              className="flex w-full flex-col items-start px-4 py-3 text-left hover:bg-silver"
              onClick={() => pick(place)}
            >
              <span className="text-sm font-medium text-ink">{place.label}</span>
              <span className="text-xs text-text-secondary">{place.address}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
