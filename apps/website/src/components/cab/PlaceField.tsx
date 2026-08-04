"use client";

import { useEffect, useRef, useState } from "react";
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
  label: string;
  value: SelectedPlace | null;
  onChange: (place: SelectedPlace | null) => void;
  placeholder?: string;
};

export function PlaceField({ label, value, onChange, placeholder }: PlaceFieldProps) {
  const [query, setQuery] = useState(value?.address || "");
  const [results, setResults] = useState<SelectedPlace[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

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
        const res = await fetch(`/api/v1/places/autocomplete?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.places || []);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [query, open]);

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

  return (
    <div ref={boxRef} className="relative">
      <Label>{label}</Label>
      <div className="relative mt-1">
        <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-map-blue" strokeWidth={1.75} />
        <Input
          className="pl-10"
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            onChange(null);
            setOpen(true);
          }}
        />
      </div>
      {open ? (
        <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-[16px] border border-border bg-paper shadow-[0_18px_50px_rgba(17,17,17,0.12)]">
          {loading ? <p className="px-4 py-3 text-sm text-text-muted">Searching…</p> : null}
          {!loading && !results.length ? (
            <p className="px-4 py-3 text-sm text-text-muted">No places found</p>
          ) : null}
          {results.map((place) => (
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
