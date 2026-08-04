"use client";

import { mapColors, tokens } from "@mitchellscab/design-tokens";

type Point = { lat: number; lng: number };

type RideMapProps = {
  pickup?: Point | null;
  dropoff?: Point | null;
  driver?: Point | null;
  path?: Point[];
  className?: string;
  height?: number | string;
  /** Fill parent instead of fixed height (B7). */
  fill?: boolean;
  /** Hide outer radius when nested in a full-bleed stage. */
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

/**
 * B7 — denser street-style ride map (Maps-like, no third-party branding).
 */
export function RideMap({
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
  const bounds: Point[] = [];
  if (path.length) bounds.push(...path);
  if (pickup) bounds.push(pickup);
  if (dropoff) bounds.push(dropoff);
  if (driver) bounds.push(driver);
  if (!bounds.length) bounds.push({ lat: -34.05, lng: 18.62 }, { lat: -34.045, lng: 18.63 });

  const toXY = (p: Point) => project(bounds, p, width, svgH);
  const routeSource = path.length ? path : pickup && dropoff ? [pickup, dropoff] : [];
  const routeXY = routeSource.map(toXY);
  const d = routeXY.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const pickupXY = pickup ? toXY(pickup) : null;
  const dropoffXY = dropoff ? toXY(dropoff) : null;
  const driverXY = driver ? toXY(driver) : null;

  return (
    <div
      className={`${bare ? "" : "overflow-hidden rounded-[24px] shadow-[0_8px_30px_rgba(17,17,17,0.08)]"} ${className}`}
      style={{
        height: fill ? "100%" : height,
        background: mapColors.canvas,
      }}
    >
      <svg viewBox={`0 0 ${width} ${svgH}`} className="h-full w-full" aria-label="Ride map" preserveAspectRatio="xMidYMid slice">
        <rect width={width} height={svgH} fill="#e8eef4" />

        {/* Parks */}
        <rect x="24" y="40" width="90" height="70" rx="6" fill="#c8e6c9" opacity="0.9" />
        <rect x="400" y="180" width="100" height="60" rx="6" fill="#c8e6c9" opacity="0.85" />
        <ellipse cx="90" cy={svgH - 90} rx="55" ry="40" fill="#b7dfb8" opacity="0.8" />

        {/* Building blocks */}
        {[
          [120, 50, 70, 55],
          [210, 35, 60, 70],
          [40, 140, 80, 50],
          [140, 150, 75, 45],
          [250, 130, 95, 60],
          [50, 240, 100, 55],
          [180, 250, 80, 50],
          [300, 230, 70, 55],
          [400, 280, 90, 70],
          [60, 340, 85, 50],
          [180, 360, 110, 45],
          [320, 350, 80, 60],
        ].map(([x, y, w, h], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width={w}
            height={h}
            rx="3"
            fill={i % 2 ? "#cfd8e4" : "#d4dde8"}
            stroke="#c5d0de"
            strokeWidth="0.6"
          />
        ))}

        {/* Road grid */}
        <g stroke="#ffffff" strokeWidth="8" strokeLinecap="round" fill="none">
          {[110, 200, 290, 380, 470].map((y) => (
            <path key={`h${y}`} d={`M0 ${y} H${width}`} />
          ))}
          {[100, 200, 300, 400, 480].map((x) => (
            <path key={`v${x}`} d={`M${x} 0 V${svgH}`} />
          ))}
        </g>
        {/* Arterials */}
        <path d={`M0 290 H${width}`} fill="none" stroke="#f5d76e" strokeWidth="10" />
        <path d={`M300 0 V${svgH}`} fill="none" stroke="#f5d76e" strokeWidth="9" />

        {d ? (
          <>
            <path d={d} fill="none" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <path
              d={d}
              fill="none"
              stroke={mapColors.route}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : null}

        {pickupXY ? (
          <g>
            <circle cx={pickupXY.x} cy={pickupXY.y} r="16" fill={mapColors.live} opacity="0.2" />
            <circle cx={pickupXY.x} cy={pickupXY.y} r="8" fill={mapColors.live} stroke={tokens.paper} strokeWidth="2.5" />
          </g>
        ) : null}

        {driverXY ? (
          <g>
            <circle cx={driverXY.x} cy={driverXY.y} r="15" fill="#111111" stroke={tokens.paper} strokeWidth="2" />
            <circle cx={driverXY.x} cy={driverXY.y} r="4" fill={mapColors.route} />
          </g>
        ) : null}

        {dropoffXY ? (
          <g>
            <path
              d={`M${dropoffXY.x} ${dropoffXY.y - 22} c-10 0-18 8-18 18 0 14 18 28 18 28s18-14 18-28c0-10-8-18-18-18z`}
              fill={mapColors.destination}
            />
            <circle cx={dropoffXY.x} cy={dropoffXY.y - 4} r="4.5" fill={mapColors.destinationDot} />
          </g>
        ) : null}
      </svg>
    </div>
  );
}
