"use client";

import { useEffect, useRef, useState } from "react";
import { mapColors, tokens } from "@mitchellscab/design-tokens";
import { GoogleRideMap, hasGoogleMapsWebKey } from "@/components/cab/GoogleRideMap";

type Point = { lat: number; lng: number };

type RideMapProps = {
  pickup?: Point | null;
  dropoff?: Point | null;
  driver?: Point | null;
  path?: Point[];
  className?: string;
  height?: number | string;
  fill?: boolean;
  bare?: boolean;
};

function project(points: Point[], target: Point, width: number, height: number, pad = 36) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = Math.max(maxLat - minLat, 0.004);
  const lngSpan = Math.max(maxLng - minLng, 0.004);

  return {
    x: pad + ((target.lng - minLng) / lngSpan) * (width - pad * 2),
    y: height - pad - ((target.lat - minLat) / latSpan) * (height - pad * 2),
  };
}

function PreviewMap({
  pickup,
  dropoff,
  driver,
  path = [],
  className = "",
  height = 280,
  fill = false,
  bare = false,
}: RideMapProps) {
  const width = 560;
  const svgH = typeof height === "number" ? height : 520;
  const [smoothDriver, setSmoothDriver] = useState<Point | null>(driver ?? null);
  const animRef = useRef<number | null>(null);
  const fromRef = useRef<Point | null>(null);

  useEffect(() => {
    if (!driver) {
      setSmoothDriver(null);
      return;
    }
    if (!smoothDriver) {
      setSmoothDriver(driver);
      fromRef.current = driver;
      return;
    }
    const from = fromRef.current || smoothDriver;
    const to = driver;
    const start = performance.now();
    const duration = 900;
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      setSmoothDriver({
        lat: from.lat + (to.lat - from.lat) * ease,
        lng: from.lng + (to.lng - from.lng) * ease,
      });
      if (t < 1) animRef.current = requestAnimationFrame(tick);
      else fromRef.current = to;
    };
    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driver?.lat, driver?.lng]);

  const bounds: Point[] = [];
  if (path.length) bounds.push(...path);
  if (pickup) bounds.push(pickup);
  if (dropoff) bounds.push(dropoff);
  if (smoothDriver) bounds.push(smoothDriver);
  if (!bounds.length) bounds.push({ lat: -34.05, lng: 18.62 }, { lat: -34.045, lng: 18.63 });

  const toXY = (p: Point) => project(bounds, p, width, svgH);
  const routeSource = path.length ? path : pickup && dropoff ? [pickup, dropoff] : [];
  const routeXY = routeSource.map(toXY);
  const d = routeXY.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const pickupXY = pickup ? toXY(pickup) : null;
  const dropoffXY = dropoff ? toXY(dropoff) : null;
  const driverXY = smoothDriver ? toXY(smoothDriver) : null;

  return (
    <div
      className={`relative ${bare ? "" : "overflow-hidden rounded-[24px] shadow-[0_8px_30px_rgba(17,17,17,0.08)]"} ${className}`}
      style={{ height: fill ? "100%" : height, background: mapColors.canvas }}
    >
      <div className="absolute left-3 top-3 z-10 rounded-full bg-paper/90 px-2.5 py-1 text-[10px] font-medium text-text-secondary shadow">
        Preview map · add Google Maps web key for live streets
      </div>
      <svg viewBox={`0 0 ${width} ${svgH}`} className="h-full w-full" aria-label="Preview ride map" preserveAspectRatio="xMidYMid slice">
        <rect width={width} height={svgH} fill="#e8eef4" />
        <g stroke="#ffffff" strokeWidth="8" strokeLinecap="round" fill="none">
          {[110, 200, 290, 380, 470].map((y) => (
            <path key={`h${y}`} d={`M0 ${y} H${width}`} />
          ))}
          {[100, 200, 300, 400, 480].map((x) => (
            <path key={`v${x}`} d={`M${x} 0 V${svgH}`} />
          ))}
        </g>
        {d ? (
          <path d={d} fill="none" stroke={mapColors.route} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        ) : null}
        {pickupXY ? <circle cx={pickupXY.x} cy={pickupXY.y} r="8" fill={mapColors.live} stroke={tokens.paper} strokeWidth="2.5" /> : null}
        {driverXY ? <circle cx={driverXY.x} cy={driverXY.y} r="10" fill="#111111" stroke={tokens.paper} strokeWidth="2" /> : null}
        {dropoffXY ? <circle cx={dropoffXY.x} cy={dropoffXY.y} r="8" fill={mapColors.destination} stroke={tokens.paper} strokeWidth="2" /> : null}
      </svg>
    </div>
  );
}

/**
 * P6 — Prefer real Google Maps tiles; SVG preview only when web key missing.
 */
export function RideMap(props: RideMapProps) {
  const [useGoogle, setUseGoogle] = useState(false);

  useEffect(() => {
    setUseGoogle(hasGoogleMapsWebKey());
  }, []);

  if (useGoogle) {
    return (
      <div
        className={`overflow-hidden rounded-[24px] shadow-[0_8px_30px_rgba(17,17,17,0.08)] ${props.className || ""}`}
        style={{ height: props.fill ? "100%" : props.height }}
      >
        <GoogleRideMap
          pickup={props.pickup}
          dropoff={props.dropoff}
          driver={props.driver}
          path={props.path}
          height={props.height}
          className="h-full w-full"
        />
      </div>
    );
  }

  return <PreviewMap {...props} />;
}
