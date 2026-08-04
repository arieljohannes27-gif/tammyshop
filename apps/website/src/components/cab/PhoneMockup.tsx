"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * B6 — Realistic product mock for the home hero.
 * Visual SoT for B7 live rider trip chrome (`RiderTripLive`).
 * Map, ETA, driver photo, fare, Journey Timeline™, Share, Emergency, Call / Chat.
 */
export function PhoneMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease, delay: 0.12 }}
      className="relative mx-auto w-full max-w-[248px] sm:max-w-[268px] lg:max-w-[288px]"
    >
      <div className="absolute -inset-8 rounded-[48px] bg-ink/[0.04] blur-2xl" />

      <div
        className="relative"
        style={{
          padding: "9px",
          borderRadius: "42px",
          background:
            "linear-gradient(160deg, #5c5c5e 0%, #2c2c2e 22%, #8e8e93 48%, #1c1c1e 78%, #3a3a3c 100%)",
          boxShadow:
            "0 28px 56px rgba(17,17,17,0.22), 0 0 0 0.5px rgba(255,255,255,0.12) inset",
        }}
      >
        <div className="absolute -left-[1.5px] top-[88px] h-[22px] w-[2.5px] rounded-l-sm bg-[#3a3a3c]" />
        <div className="absolute -left-[1.5px] top-[120px] h-[42px] w-[2.5px] rounded-l-sm bg-[#3a3a3c]" />
        <div className="absolute -left-[1.5px] top-[168px] h-[42px] w-[2.5px] rounded-l-sm bg-[#3a3a3c]" />
        <div className="absolute -right-[1.5px] top-[140px] h-[62px] w-[2.5px] rounded-r-sm bg-[#3a3a3c]" />

        <div className="relative overflow-hidden bg-black" style={{ borderRadius: "34px" }}>
          <div className="relative aspect-[9/19.5] w-full overflow-hidden bg-[#e8eef5]">
            {/* Glass */}
            <div
              className="pointer-events-none absolute inset-0 z-40"
              style={{
                background:
                  "linear-gradient(125deg, rgba(255,255,255,0.14) 0%, transparent 28%, transparent 62%, rgba(255,255,255,0.04) 100%)",
              }}
            />

            {/* Status bar */}
            <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 pt-3 text-[9px] font-semibold text-ink/85">
              <span className="tabular">9:41</span>
              <div className="flex items-center gap-1 opacity-75">
                <svg width="12" height="9" viewBox="0 0 16 11" fill="currentColor" aria-hidden>
                  <rect x="0" y="7" width="3" height="4" rx="0.5" />
                  <rect x="4.5" y="5" width="3" height="6" rx="0.5" />
                  <rect x="9" y="2.5" width="3" height="8.5" rx="0.5" />
                  <rect x="13.5" y="0" width="2.5" height="11" rx="0.5" opacity="0.35" />
                </svg>
                <svg width="12" height="9" viewBox="0 0 16 12" fill="currentColor" aria-hidden>
                  <path d="M8 3.2c1.6 0 3.1.6 4.2 1.7l-1.1 1.1A4.3 4.3 0 0 0 8 4.8c-1.2 0-2.3.5-3.1 1.2L3.8 4.9A5.9 5.9 0 0 1 8 3.2zm0 3.2c.9 0 1.7.3 2.3.9L8 10.6 5.7 7.3c.6-.6 1.4-.9 2.3-.9zm0-6.4c2.4 0 4.6.9 6.3 2.5L13.2 3.6A7.4 7.4 0 0 0 8 1.6C5.9 1.6 4 2.4 2.8 3.6L1.7 2.5A9.1 9.1 0 0 1 8 0z" />
                </svg>
                <svg width="20" height="9" viewBox="0 0 25 12" aria-hidden>
                  <rect
                    x="0.5"
                    y="0.5"
                    width="21"
                    height="11"
                    rx="2.5"
                    stroke="currentColor"
                    strokeOpacity="0.45"
                    fill="none"
                  />
                  <rect x="2" y="2" width="16" height="8" rx="1.5" fill="currentColor" />
                  <rect x="22.5" y="3.5" width="2" height="5" rx="0.5" fill="currentColor" opacity="0.4" />
                </svg>
              </div>
            </div>

            {/* Dynamic Island */}
            <div className="absolute left-1/2 top-2.5 z-30 h-[22px] w-[86px] -translate-x-1/2 rounded-full bg-black">
              <div className="absolute right-5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#1a1a1c] ring-1 ring-white/10" />
            </div>

            {/* Street map */}
            <div className="absolute inset-0">
              <svg viewBox="0 0 280 560" className="h-full w-full" aria-hidden>
                <defs>
                  <linearGradient id="phRoute" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0%" stopColor="#2D9CFF" />
                    <stop offset="55%" stopColor="#FFC72C" />
                    <stop offset="100%" stopColor="#E5A800" />
                  </linearGradient>
                  <filter id="pinShadow" x="-40%" y="-20%" width="180%" height="180%">
                    <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" floodOpacity="0.28" />
                  </filter>
                </defs>

                {/* Base — Maps-like parchment */}
                <rect width="280" height="560" fill="#e8eef4" />

                {/* Parks */}
                <rect x="12" y="72" width="72" height="58" rx="4" fill="#c8e6c9" />
                <rect x="195" y="200" width="70" height="48" rx="4" fill="#c8e6c9" />
                <ellipse cx="48" cy="380" rx="36" ry="28" fill="#b7dfb8" />

                {/* Water */}
                <path
                  d="M210 40 C240 55, 270 70, 280 95 L280 130 C250 115, 220 100, 200 80 Z"
                  fill="#a8d4f0"
                  opacity="0.85"
                />

                {/* Building blocks */}
                <rect x="95" y="68" width="42" height="36" rx="2" fill="#d4dde8" stroke="#c5d0de" strokeWidth="0.5" />
                <rect x="145" y="55" width="38" height="48" rx="2" fill="#cfd8e4" stroke="#c5d0de" strokeWidth="0.5" />
                <rect x="20" y="150" width="55" height="40" rx="2" fill="#d4dde8" />
                <rect x="85" y="155" width="48" height="32" rx="2" fill="#c9d3e0" />
                <rect x="145" y="140" width="60" height="44" rx="2" fill="#d4dde8" />
                <rect x="30" y="220" width="70" height="50" rx="2" fill="#cfd8e4" />
                <rect x="115" y="230" width="55" height="38" rx="2" fill="#d4dde8" />
                <rect x="20" y="300" width="50" height="42" rx="2" fill="#c9d3e0" />
                <rect x="85" y="290" width="65" height="48" rx="2" fill="#d4dde8" />
                <rect x="165" y="280" width="48" height="36" rx="2" fill="#cfd8e4" />
                <rect x="40" y="400" width="58" height="40" rx="2" fill="#d4dde8" />
                <rect x="115" y="410" width="72" height="36" rx="2" fill="#c9d3e0" />
                <rect x="200" y="360" width="55" height="55" rx="2" fill="#d4dde8" />

                {/* Minor roads */}
                <g stroke="#ffffff" strokeWidth="5" strokeLinecap="round" fill="none">
                  <path d="M0 120 H280" />
                  <path d="M0 200 H280" />
                  <path d="M0 275 H280" />
                  <path d="M0 355 H280" />
                  <path d="M0 430 H280" />
                  <path d="M70 40 V520" />
                  <path d="M140 40 V520" />
                  <path d="M210 40 V520" />
                </g>
                {/* Road borders */}
                <g stroke="#c5d0de" strokeWidth="0.6" strokeLinecap="round" fill="none" opacity="0.7">
                  <path d="M0 117 H280 M0 123 H280" />
                  <path d="M0 197 H280 M0 203 H280" />
                  <path d="M0 272 H280 M0 278 H280" />
                  <path d="M67 40 V520 M73 40 V520" />
                  <path d="M137 40 V520 M143 40 V520" />
                </g>

                {/* Arterial (yellow like Google) */}
                <path
                  d="M0 275 H280"
                  fill="none"
                  stroke="#f5d76e"
                  strokeWidth="7"
                  strokeLinecap="butt"
                />
                <path
                  d="M140 40 V520"
                  fill="none"
                  stroke="#f5d76e"
                  strokeWidth="6"
                  strokeLinecap="butt"
                />

                {/* Street labels */}
                <text x="78" y="114" fill="#7a8799" fontSize="7" fontFamily="system-ui,sans-serif" fontWeight="600">
                  8th Ave
                </text>
                <text
                  x="148"
                  y="268"
                  fill="#7a8799"
                  fontSize="7"
                  fontFamily="system-ui,sans-serif"
                  fontWeight="600"
                  transform="rotate(-90 148 268)"
                >
                  AZ Berman Dr
                </text>
                <text x="16" y="348" fill="#7a8799" fontSize="6.5" fontFamily="system-ui,sans-serif" fontWeight="600">
                  Morgenster Rd
                </text>

                {/* Route */}
                <path
                  d="M52 455 C 78 410, 100 360, 128 300 C 152 248, 176 205, 218 148"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="8"
                  strokeLinecap="round"
                  opacity="0.9"
                />
                <motion.path
                  d="M52 455 C 78 410, 100 360, 128 300 C 152 248, 176 205, 218 148"
                  fill="none"
                  stroke="url(#phRoute)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.45, ease: "easeInOut", delay: 0.2 }}
                />

                {/* Pickup (blue) */}
                <g filter="url(#pinShadow)">
                  <circle cx="52" cy="455" r="14" fill="#2D9CFF" opacity="0.18" />
                  <circle cx="52" cy="455" r="7" fill="#2D9CFF" stroke="#fff" strokeWidth="2" />
                </g>

                {/* Driver car */}
                <motion.g
                  filter="url(#pinShadow)"
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <circle cx="128" cy="298" r="13" fill="#111111" stroke="#fff" strokeWidth="1.5" />
                  <path
                    d="M121 299 h14 M123 296.5 h3 M130 296.5 h3"
                    stroke="#FFC72C"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="128" cy="299" r="2.2" fill="#FFC72C" />
                </motion.g>

                {/* Destination pin */}
                <g filter="url(#pinShadow)">
                  <path
                    d="M218 124 c-11 0-20 9-20 20 0 16 20 32 20 32s20-16 20-32c0-11-9-20-20-20z"
                    fill="#111111"
                  />
                  <circle cx="218" cy="144" r="5" fill="#FFC72C" />
                </g>
              </svg>
            </div>

            {/* Maps search chip */}
            <div className="absolute inset-x-3 top-11 z-20">
              <div className="flex items-center gap-2 rounded-full bg-white px-2.5 py-1.5 shadow-[0_4px_16px_rgba(17,17,17,0.12)]">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle cx="11" cy="11" r="6.5" stroke="#6b7280" strokeWidth="2" />
                  <path d="M16 16l4 4" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span className="flex-1 truncate text-[10px] font-medium text-ink/80">
                  Mitchells Plain · live
                </span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-silver text-[9px] font-bold text-ink">
                  ≡
                </span>
              </div>
            </div>

            {/* ETA floating card */}
            <div className="absolute left-3 top-[4.6rem] z-20 rounded-xl bg-white/95 px-2.5 py-1.5 shadow-[0_6px_18px_rgba(17,17,17,0.12)] backdrop-blur-sm">
              <p className="font-display text-[15px] font-extrabold leading-none tabular text-ink">4</p>
              <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-wide text-text-secondary">
                min
              </p>
            </div>

            {/* Recenter */}
            <div className="absolute right-3 top-[11.5rem] z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-[0_4px_14px_rgba(17,17,17,0.14)]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="12" cy="12" r="3" stroke="#111" strokeWidth="2" />
                <path
                  d="M12 3v3M12 18v3M3 12h3M18 12h3"
                  stroke="#111"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* SafeJourney live pill */}
            <div className="absolute right-3 top-[4.6rem] z-20 rounded-full bg-ink px-2 py-1 text-[8px] font-semibold tracking-wide text-paper shadow-md">
              <span className="mr-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#2D9CFF]" />
              SafeJourney™
            </div>

            {/* Bottom sheet */}
            <div className="absolute inset-x-0 bottom-0 z-20 rounded-t-[22px] bg-white px-3 pb-4 pt-1.5 shadow-[0_-14px_40px_rgba(17,17,17,0.14)]">
              <div className="mx-auto mb-1.5 h-1 w-8 rounded-full bg-border" />

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display text-[12px] font-bold leading-tight tracking-tight text-ink">
                    Thabo is on the way
                  </p>
                  <p className="mt-0.5 text-[8px] text-text-secondary">
                    Arriving · AZ Berman Drive
                  </p>
                </div>
                <div className="shrink-0 rounded-lg bg-silver px-2 py-1 text-right">
                  <p className="font-display text-[11px] font-bold tabular text-ink">R68</p>
                  <p className="text-[7px] text-text-muted">cash</p>
                </div>
              </div>

              {/* Route strip */}
              <div className="mt-1.5 flex gap-2 rounded-xl bg-silver/80 px-2 py-1.5">
                <div className="flex flex-col items-center pt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2D9CFF]" />
                  <span className="my-0.5 w-px flex-1 bg-border" />
                  <span className="h-1.5 w-1.5 rounded-sm bg-ink" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div>
                    <p className="truncate text-[8px] font-semibold text-ink">Pick up · Home</p>
                    <p className="truncate text-[7px] text-text-secondary">14 Silversands Ave</p>
                  </div>
                  <div>
                    <p className="truncate text-[8px] font-semibold text-ink">Drop off · Shoprite</p>
                    <p className="truncate text-[7px] text-text-secondary">Town Centre, Mitchells Plain</p>
                  </div>
                </div>
              </div>

              {/* Driver */}
              <div className="mt-1.5 flex items-center gap-2">
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-mustard/40">
                  <Image
                    src="/mock/driver-thabo.jpg"
                    alt="Driver Thabo"
                    fill
                    sizes="40px"
                    className="object-cover"
                    priority
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate font-display text-[11px] font-bold text-ink">Thabo M.</p>
                    <span className="text-[8px] font-semibold text-ink">★ 4.9</span>
                  </div>
                  <p className="truncate text-[8px] text-text-secondary">
                    Toyota Corolla · CA 482-919
                  </p>
                  <p className="text-[7px] font-medium text-[#2D9CFF]">Verified driver</p>
                </div>
              </div>

              {/* Journey Timeline */}
              <div className="mt-1.5">
                <p className="text-[7px] font-semibold uppercase tracking-wider text-text-muted">
                  Journey Timeline™
                </p>
                <div className="mt-1 flex items-center gap-1">
                  {[
                    { label: "Booked", done: true },
                    { label: "Assigned", done: true },
                    { label: "En route", done: true, live: true },
                    { label: "Arrive", done: false },
                  ].map((step, i) => (
                    <div key={step.label} className="flex min-w-0 flex-1 items-center gap-1">
                      <div className="min-w-0 flex-1 text-center">
                        <div
                          className={`mx-auto h-1.5 w-full rounded-full ${
                            step.done ? (step.live ? "bg-[#2D9CFF]" : "bg-mustard") : "bg-border"
                          }`}
                        />
                        <p
                          className={`mt-1 truncate text-[7px] font-medium ${
                            step.live ? "text-[#2D9CFF]" : step.done ? "text-ink" : "text-text-muted"
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                      {i < 3 ? <span className="mb-3 h-px w-1 shrink-0 bg-transparent" /> : null}
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions — Call · Message · Share Journey · Emergency */}
              <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                <ActionTile label="Call">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M7 3h3l1.5 4-2 1.5a12 12 0 0 0 5 5L16 12l4 1.5V17a2 2 0 0 1-2 2A14 14 0 0 1 5 5a2 2 0 0 1 2-2z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  </svg>
                </ActionTile>
                <ActionTile label="Chat">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3v-3.5A2.5 2.5 0 0 1 5 13.5v-7z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  </svg>
                </ActionTile>
                <ActionTile label="Share">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <circle cx="18" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.8" />
                    <circle cx="6" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.8" />
                    <circle cx="18" cy="19" r="2.5" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M8.3 10.8l7.4-4.2M8.3 13.2l7.4 4.2" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                </ActionTile>
                <ActionTile label="SOS" danger>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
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
              <p className="mt-1.5 text-center text-[7px] text-text-muted">
                Share Journey · Emergency contact ready
              </p>
            </div>

            <div className="absolute bottom-1.5 left-1/2 z-30 h-[3px] w-[88px] -translate-x-1/2 rounded-full bg-ink/20" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ActionTile({
  label,
  children,
  danger = false,
}: {
  label: string;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 ${
        danger ? "bg-ink text-paper" : "bg-silver text-ink"
      }`}
    >
      {children}
      <span className="text-[7px] font-semibold">{label}</span>
    </div>
  );
}
