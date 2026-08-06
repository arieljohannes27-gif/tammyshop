"use client";

import { useEffect, useRef, useState } from "react";
import { tokens } from "@mitchellscab/design-tokens";

type Point = { lat: number; lng: number };

declare global {
  interface Window {
    google?: typeof google;
    __mcMapsPromise?: Promise<void>;
  }
}

function mapsKey() {
  return (
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_WEB_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    ""
  ).trim();
}

function loadGoogleMaps(key: string) {
  if (typeof window === "undefined") return Promise.reject(new Error("ssr"));
  if (window.google?.maps) return Promise.resolve();
  if (window.__mcMapsPromise) return window.__mcMapsPromise;

  window.__mcMapsPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>("script[data-mc-maps]");
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("maps load failed")));
      return;
    }
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}`;
    script.async = true;
    script.defer = true;
    script.dataset.mcMaps = "1";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("maps load failed"));
    document.head.appendChild(script);
  });
  return window.__mcMapsPromise;
}

/** Real Google Maps tiles + mustard route — DS2 / P6. */
export function GoogleRideMap({
  pickup,
  dropoff,
  driver,
  path = [],
  className = "",
  height = 280,
}: {
  pickup?: Point | null;
  dropoff?: Point | null;
  driver?: Point | null;
  path?: Point[];
  className?: string;
  height?: number | string;
}) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const overlays = useRef<google.maps.MVCObject[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const h = typeof height === "number" ? `${height}px` : height;

  useEffect(() => {
    const key = mapsKey();
    if (!key) {
      setFailed(true);
      return;
    }
    let cancelled = false;
    loadGoogleMaps(key)
      .then(() => {
        if (cancelled || !elRef.current || !window.google?.maps) return;
        const center = pickup || dropoff || driver || { lat: -34.048, lng: 18.62 };
        mapRef.current = new window.google.maps.Map(elRef.current, {
          center,
          zoom: 13,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "greedy",
          styles: [
            { featureType: "poi", stylers: [{ visibility: "off" }] },
            { featureType: "transit", stylers: [{ visibility: "simplified" }] },
          ],
        });
        setReady(true);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready || !mapRef.current || !window.google?.maps) return;
    const map = mapRef.current;
    const g = window.google.maps;

    overlays.current.forEach((o) => {
      if ("setMap" in o) (o as google.maps.Marker).setMap(null);
    });
    overlays.current = [];

    const bounds = new g.LatLngBounds();
    const addMarker = (p: Point, color: string, label?: string) => {
      const m = new g.Marker({
        map,
        position: p,
        label: label ? { text: label, color: "#111", fontWeight: "700" } : undefined,
        icon: {
          path: g.SymbolPath.CIRCLE,
          scale: 9,
          fillColor: color,
          fillOpacity: 1,
          strokeColor: "#fff",
          strokeWeight: 2,
        },
      });
      overlays.current.push(m);
      bounds.extend(p);
    };

    if (pickup) addMarker(pickup, tokens.mustard, "A");
    if (dropoff) addMarker(dropoff, tokens.ink, "B");
    if (driver) addMarker(driver, tokens.mapBlue);

    if (path.length > 1) {
      const poly = new g.Polyline({
        map,
        path,
        strokeColor: tokens.mustard,
        strokeOpacity: 0.95,
        strokeWeight: 5,
      });
      overlays.current.push(poly);
      path.forEach((p) => bounds.extend(p));
    }

    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, 56);
    }
  }, [ready, pickup, dropoff, driver, path]);

  if (failed) return null;

  return (
    <div
      ref={elRef}
      className={className}
      style={{ width: "100%", height: h, minHeight: typeof height === "number" ? height : 280 }}
      aria-label="Live map"
    />
  );
}

export function hasGoogleMapsWebKey() {
  return Boolean(mapsKey());
}
