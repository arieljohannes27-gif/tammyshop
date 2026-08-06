"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Phone, MessageSquare, Search, MapPin } from "lucide-react";
import { Button, Input } from "@/components/ui";
import {
  EmptyState,
  JourneyLine,
  KpiStat,
  KpiStrip,
  StatusChip,
  fadeUp,
  pulseLive,
} from "@/components/ds";
import { RideMap } from "@/components/cab/RideMap";
import { formatCurrency } from "@/lib/utils";
import { paymentMethodLabel } from "@/lib/payment-labels";

type TripRow = {
  id: string;
  status: string;
  fareCents: number;
  paymentMethod?: string;
  pickupAddress: string;
  dropoffAddress: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
  rideClass?: string;
  vehicleCategory?: string;
  reassignCount?: number;
  customer?: { user?: { fullName?: string; phone?: string | null; email?: string | null } };
  driver?: {
    id?: string;
    lastLat?: number | null;
    lastLng?: number | null;
    user?: { fullName?: string; phone?: string | null; email?: string | null };
  } | null;
  vehicle?: { make?: string; model?: string; colour?: string; plateNumber?: string } | null;
};

type DriverRow = {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  isOnline: boolean;
  busy: boolean;
  lastLat: number | null;
  lastLng: number | null;
  vehicles: { rideClass: string; category: string; plateNumber: string; make: string; model: string }[];
  currentTrip: { id: string; status: string } | null;
};

type TicketRow = {
  id: string;
  subject: string;
  status: string;
  tripId?: string | null;
  createdAt: string;
  opener?: { fullName?: string; phone?: string | null };
  messages?: { body: string }[];
};

type Kpis = {
  activeTrips: number;
  searching: number;
  onlineDrivers: number;
  busyDrivers: number;
  openSos: number;
  openLostProperty: number;
};

type SearchHit = {
  type: "trip" | "driver" | "customer";
  id: string;
  label: string;
  detail: string;
  phone?: string | null;
  status?: string;
};

type TripFilter = "ALL" | "SEARCHING" | "ASSIGNED" | "IN_PROGRESS";
type DriverFilter = "ALL" | "ONLINE" | "OFFLINE" | "BUSY";

const ASSIGNED = ["ACCEPTED", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED"];
const LIVE = ["SEARCHING", "ACCEPTED", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED", "IN_PROGRESS"];

function statusTone(status: string): "live" | "success" | "danger" | "warning" | "neutral" {
  if (status === "SEARCHING") return "live";
  if (status === "IN_PROGRESS") return "success";
  if (status.includes("CANCEL") || status === "FAILED_PAYMENT") return "danger";
  if (ASSIGNED.includes(status)) return "warning";
  return "neutral";
}

function telHref(phone?: string | null) {
  if (!phone) return null;
  return `tel:${phone.replace(/\s+/g, "")}`;
}

function messageHref(opts: { tripId?: string; email?: string | null; ticketId?: string }) {
  if (opts.ticketId) return `/ops/support?ticket=${opts.ticketId}`;
  if (opts.tripId) {
    return `/ops/support?trip=${opts.tripId}`;
  }
  if (opts.email) return `mailto:${opts.email}?subject=MitchellsCAB%20dispatch`;
  return "/ops/support";
}

export function DispatchBoard() {
  const [trips, setTrips] = useState<TripRow[]>([]);
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [sosTickets, setSosTickets] = useState<TicketRow[]>([]);
  const [lostTickets, setLostTickets] = useState<TicketRow[]>([]);
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tripFilter, setTripFilter] = useState<TripFilter>("ALL");
  const [driverFilter, setDriverFilter] = useState<DriverFilter>("ONLINE");
  const [assignPick, setAssignPick] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  async function load() {
    const res = await fetch("/api/v1/ops/board");
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Could not load board");
      return;
    }
    setTrips(d.trips || []);
    setDrivers(d.drivers || []);
    setSosTickets(d.sosTickets || []);
    setLostTickets(d.lostPropertyTickets || []);
    setKpis(d.kpis || null);
    setError(null);
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    const el = document.getElementById(hash);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [kpis]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setHits([]);
      return;
    }
    const handle = setTimeout(async () => {
      const res = await fetch(`/api/v1/ops/search?q=${encodeURIComponent(query.trim())}`);
      const d = await res.json();
      if (!res.ok) return;
      setHits([...(d.trips || []), ...(d.drivers || []), ...(d.customers || [])]);
      setSearchOpen(true);
    }, 280);
    return () => clearTimeout(handle);
  }, [query]);

  const liveTrips = useMemo(
    () => trips.filter((t) => LIVE.includes(t.status)),
    [trips],
  );

  const filteredTrips = useMemo(() => {
    return liveTrips.filter((t) => {
      if (tripFilter === "SEARCHING") return t.status === "SEARCHING";
      if (tripFilter === "ASSIGNED") return ASSIGNED.includes(t.status);
      if (tripFilter === "IN_PROGRESS") return t.status === "IN_PROGRESS";
      return true;
    });
  }, [liveTrips, tripFilter]);

  const filteredDrivers = useMemo(() => {
    return drivers.filter((d) => {
      if (driverFilter === "ONLINE") return d.isOnline && !d.busy;
      if (driverFilter === "OFFLINE") return !d.isOnline;
      if (driverFilter === "BUSY") return d.busy;
      return true;
    });
  }, [drivers, driverFilter]);

  const selected = useMemo(() => {
    if (selectedId) {
      return trips.find((t) => t.id === selectedId) || filteredTrips[0] || null;
    }
    return filteredTrips[0] || null;
  }, [selectedId, trips, filteredTrips]);

  function driversForTrip(trip: TripRow) {
    return drivers
      .filter((d) => {
        if (d.busy && d.currentTrip?.id !== trip.id) return false;
        return d.vehicles.some(
          (v) =>
            v.category === (trip.vehicleCategory || "CAR") &&
            v.rideClass === (trip.rideClass || "SEDAN"),
        );
      })
      .sort((a, b) => Number(b.isOnline) - Number(a.isOnline) || a.fullName.localeCompare(b.fullName));
  }

  async function cancelTrip(id: string) {
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/v1/trips/${id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", reason: "Cancelled by operations" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not cancel");
        return;
      }
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function assignOrReassign(trip: TripRow) {
    const driverId = assignPick[trip.id];
    if (!driverId) {
      setError("Pick a driver first");
      return;
    }
    setError(null);
    setBusyId(trip.id);
    const isReassign = trip.status !== "SEARCHING";
    try {
      const res = await fetch(isReassign ? "/api/v1/ops/reassign" : "/api/v1/ops/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: trip.id, driverId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not assign");
        return;
      }
      setAssignPick((prev) => ({ ...prev, [trip.id]: "" }));
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function markCashPaid(id: string) {
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch("/api/v1/payments/cash/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not mark paid");
        return;
      }
      await load();
    } finally {
      setBusyId(null);
    }
  }

  const awaitingPay = trips.filter((t) => ["COMPLETED", "FAILED_PAYMENT"].includes(t.status));

  const mapDrivers = drivers.filter(
    (d) => d.isOnline && d.lastLat != null && d.lastLng != null,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <motion.span
              className="inline-flex h-2 w-2 rounded-full bg-mustard"
              variants={pulseLive}
              animate="animate"
            />
            <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Live board</h1>
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            Assign, reassign, call — without leaving Dispatch. Refreshes every 5 seconds.
          </p>
        </div>
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
            placeholder="Search trips, drivers, customers…"
            className="pl-9"
            aria-label="Global search"
          />
          {searchOpen && hits.length > 0 ? (
            <div className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-[16px] border border-border/70 bg-paper shadow-[0_12px_40px_rgba(17,17,17,0.12)]">
              {hits.map((h) => (
                <button
                  key={`${h.type}-${h.id}`}
                  type="button"
                  className="flex w-full flex-col gap-0.5 px-3.5 py-2.5 text-left hover:bg-silver"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (h.type === "trip") {
                      setSelectedId(h.id);
                      setTripFilter("ALL");
                    }
                    setQuery("");
                    setSearchOpen(false);
                  }}
                >
                  <span className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                    {h.type}
                  </span>
                  <span className="text-sm font-medium text-ink">{h.label}</span>
                  <span className="truncate text-xs text-text-secondary">{h.detail}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <KpiStrip className="lg:grid-cols-6">
        <KpiStat label="Active trips" value={kpis?.activeTrips ?? "—"} />
        <KpiStat label="Searching" value={kpis?.searching ?? "—"} hint="Need a driver" />
        <KpiStat label="Online free" value={kpis?.onlineDrivers ?? "—"} />
        <KpiStat label="Busy" value={kpis?.busyDrivers ?? "—"} />
        <KpiStat label="Open SOS" value={kpis?.openSos ?? "—"} />
        <KpiStat label="Lost property" value={kpis?.openLostProperty ?? "—"} />
      </KpiStrip>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["ALL", "All trips"],
            ["SEARCHING", "Searching"],
            ["ASSIGNED", "Assigned"],
            ["IN_PROGRESS", "In progress"],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            size="sm"
            variant={tripFilter === key ? "primary" : "secondary"}
            onClick={() => setTripFilter(key)}
          >
            {label}
          </Button>
        ))}
        <span className="mx-1 hidden h-8 w-px bg-border sm:block" />
        {(
          [
            ["ALL", "All drivers"],
            ["ONLINE", "Online"],
            ["OFFLINE", "Offline"],
            ["BUSY", "Busy"],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            size="sm"
            variant={driverFilter === key ? "primary" : "secondary"}
            onClick={() => setDriverFilter(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1.2fr)_minmax(260px,0.75fr)]">
        {/* Queue */}
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-ink">
            Trip queue ({filteredTrips.length})
          </h2>
          {!filteredTrips.length ? (
            <EmptyState title="No trips in this filter" detail="Waiting trips will show here as riders book." />
          ) : (
            filteredTrips.map((t, i) => {
              const customerPhone = telHref(t.customer?.user?.phone);
              const driverPhone = telHref(t.driver?.user?.phone);
              const options = driversForTrip(t).filter((d) => d.id !== t.driver?.id);
              const canAssign = t.status === "SEARCHING";
              const canReassign = ASSIGNED.includes(t.status);
              return (
                <motion.article
                  key={t.id}
                  custom={i}
                  variants={fadeUp}
                  initial="hidden"
                  animate="show"
                  className={`rounded-[22px] border bg-paper p-4 shadow-[0_8px_30px_rgba(17,17,17,0.05)] transition ${
                    selected?.id === t.id ? "border-mustard ring-2 ring-mustard/30" : "border-border/60"
                  }`}
                >
                  <button type="button" className="w-full text-left" onClick={() => setSelectedId(t.id)}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <StatusChip tone={statusTone(t.status)}>
                        {t.status.replace(/_/g, " ")}
                      </StatusChip>
                      <p className="font-display text-sm font-bold tabular text-ink">
                        {formatCurrency(t.fareCents)}
                      </p>
                    </div>
                    <p className="mt-2 text-sm font-medium text-ink">
                      {t.customer?.user?.fullName || "Customer"}
                      {t.driver?.user?.fullName ? (
                        <span className="text-text-secondary"> → {t.driver.user.fullName}</span>
                      ) : (
                        <span className="text-text-muted"> · finding driver</span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-text-muted">
                      {paymentMethodLabel(t.paymentMethod)}
                      {t.reassignCount ? ` · reassigned ×${t.reassignCount}` : ""}
                    </p>
                    <div className="mt-3">
                      <JourneyLine from={t.pickupAddress} to={t.dropoffAddress} />
                    </div>
                  </button>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {customerPhone ? (
                      <a href={customerPhone}>
                        <Button size="sm" variant="secondary">
                          <Phone className="mr-1.5 h-3.5 w-3.5" />
                          Customer
                        </Button>
                      </a>
                    ) : null}
                    {driverPhone ? (
                      <a href={driverPhone}>
                        <Button size="sm" variant="secondary">
                          <Phone className="mr-1.5 h-3.5 w-3.5" />
                          Driver
                        </Button>
                      </a>
                    ) : null}
                    <Link
                      href={messageHref({
                        tripId: t.id,
                        email: t.customer?.user?.email || t.driver?.user?.email,
                      })}
                    >
                      <Button size="sm" variant="ghost">
                        <MessageSquare className="mr-1.5 h-3.5 w-3.5" />
                        Message
                      </Button>
                    </Link>
                  </div>

                  {(canAssign || canReassign) && options.length > 0 ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <select
                        className="h-10 min-w-[10rem] flex-1 rounded-[16px] border border-border bg-paper px-3 text-sm outline-none focus:border-map-blue focus:ring-2 focus:ring-map-blue/20"
                        value={assignPick[t.id] || ""}
                        onChange={(e) =>
                          setAssignPick((prev) => ({ ...prev, [t.id]: e.target.value }))
                        }
                        aria-label={canAssign ? "Assign driver" : "Reassign driver"}
                      >
                        <option value="">
                          {canAssign ? "Assign driver…" : "Reassign driver…"}
                        </option>
                        {options.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.fullName}
                            {d.isOnline ? " · online" : " · offline"}
                            {d.vehicles[0] ? ` · ${d.vehicles[0].plateNumber}` : ""}
                          </option>
                        ))}
                      </select>
                      <Button
                        size="sm"
                        disabled={busyId === t.id || !assignPick[t.id]}
                        onClick={() => assignOrReassign(t)}
                      >
                        {canAssign ? "Assign" : "Reassign"}
                      </Button>
                    </div>
                  ) : null}

                  {LIVE.includes(t.status) ? (
                    <div className="mt-3">
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={busyId === t.id}
                        onClick={() => cancelTrip(t.id)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : null}
                </motion.article>
              );
            })
          )}

          {awaitingPay.length > 0 ? (
            <div className="space-y-2 pt-2">
              <h3 className="font-display text-base font-semibold text-ink">
                Awaiting payment ({awaitingPay.length})
              </h3>
              {awaitingPay.map((t) => (
                <div
                  key={t.id}
                  className="rounded-[18px] border border-mustard/40 bg-mustard/10 p-3"
                >
                  <p className="text-sm font-medium text-ink">
                    {formatCurrency(t.fareCents)} · {t.customer?.user?.fullName}
                  </p>
                  <p className="text-xs text-text-secondary">{t.dropoffAddress}</p>
                  <Button
                    size="sm"
                    className="mt-2"
                    disabled={busyId === t.id}
                    onClick={() => markCashPaid(t.id)}
                  >
                    Mark cash paid
                  </Button>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        {/* Map wall */}
        <section className="min-h-[420px] overflow-hidden rounded-[24px] border border-border/60 bg-paper shadow-[0_8px_30px_rgba(17,17,17,0.06)] xl:min-h-[640px]">
          <div className="flex items-center justify-between gap-2 border-b border-border/50 px-4 py-3">
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-ink">Map wall</p>
              <p className="truncate text-xs text-text-secondary">
                {selected
                  ? `${selected.customer?.user?.fullName || "Trip"} · ${selected.status.replace(/_/g, " ")}`
                  : "Select a trip in the queue"}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-text-muted">
              <MapPin className="h-3.5 w-3.5" />
              {mapDrivers.length} online plotted
            </span>
          </div>
          <div className="relative h-[360px] xl:h-[calc(100%-3.25rem)]">
            {selected ? (
              <RideMap
                pickup={{ lat: selected.pickupLat, lng: selected.pickupLng }}
                dropoff={{ lat: selected.dropoffLat, lng: selected.dropoffLng }}
                driver={
                  selected.driver?.lastLat != null && selected.driver?.lastLng != null
                    ? { lat: selected.driver.lastLat, lng: selected.driver.lastLng }
                    : null
                }
                fill
                bare
                height={560}
                className="h-full w-full"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-[#e8eef4] p-6">
                <EmptyState
                  title="Pick a trip"
                  detail="The map shows pickup, drop-off, and the assigned driver."
                  className="max-w-sm border-0 bg-transparent shadow-none"
                />
              </div>
            )}
            {mapDrivers.length > 0 ? (
              <ul className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5">
                {mapDrivers.slice(0, 8).map((d) => (
                  <li
                    key={d.id}
                    className="rounded-full bg-paper/95 px-2.5 py-1 text-[10px] font-medium text-ink shadow"
                  >
                    <span
                      className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${
                        d.busy ? "bg-warning" : "bg-success"
                      }`}
                    />
                    {d.fullName.split(" ")[0]}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="border-t border-border/50 px-4 py-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
              Drivers · {driverFilter.toLowerCase()} ({filteredDrivers.length})
            </p>
            <div className="flex max-h-36 flex-col gap-1.5 overflow-auto">
              {filteredDrivers.slice(0, 40).map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-2 rounded-[14px] bg-silver/80 px-3 py-2 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{d.fullName}</p>
                    <p className="truncate text-xs text-text-secondary">
                      {d.busy ? "Busy" : d.isOnline ? "Online" : "Offline"}
                      {d.vehicles[0] ? ` · ${d.vehicles[0].plateNumber}` : ""}
                    </p>
                  </div>
                  {d.phone ? (
                    <a href={telHref(d.phone)!} className="shrink-0">
                      <Button size="sm" variant="ghost">
                        <Phone className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                  ) : null}
                </div>
              ))}
              {!filteredDrivers.length ? (
                <p className="text-xs text-text-secondary">No drivers in this filter.</p>
              ) : null}
            </div>
          </div>
        </section>

        {/* Panels */}
        <aside className="space-y-4">
          <section
            id="sos"
            className="scroll-mt-28 rounded-[22px] border border-danger/25 bg-paper p-4 shadow-[0_8px_30px_rgba(17,17,17,0.05)]"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-ink">SOS</h2>
              <StatusChip tone="danger">{sosTickets.length} open</StatusChip>
            </div>
            <p className="mt-1 text-xs text-text-secondary">
              Tickets marked SOS / emergency / unsafe.
            </p>
            <div className="mt-3 space-y-2">
              {sosTickets.length === 0 ? (
                <p className="text-sm text-text-secondary">No open SOS tickets.</p>
              ) : (
                sosTickets.map((t) => (
                  <Link
                    key={t.id}
                    href={`/ops/support?ticket=${t.id}`}
                    className="block rounded-[16px] border border-danger/20 bg-danger/5 px-3 py-2.5 hover:bg-danger/10"
                  >
                    <p className="text-sm font-medium text-ink">{t.subject}</p>
                    <p className="text-xs text-text-secondary">
                      {t.opener?.fullName || "User"} · {t.status.replace(/_/g, " ")}
                    </p>
                    {t.messages?.[0]?.body ? (
                      <p className="mt-1 line-clamp-2 text-xs text-text-muted">{t.messages[0].body}</p>
                    ) : null}
                  </Link>
                ))
              )}
            </div>
          </section>

          <section
            id="lost-property"
            className="scroll-mt-28 rounded-[22px] border border-border/60 bg-paper p-4 shadow-[0_8px_30px_rgba(17,17,17,0.05)]"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-ink">Lost property</h2>
              <StatusChip tone="warning">{lostTickets.length} open</StatusChip>
            </div>
            <p className="mt-1 text-xs text-text-secondary">
              Reports from drivers and riders about left-behind items.
            </p>
            <div className="mt-3 space-y-2">
              {lostTickets.length === 0 ? (
                <p className="text-sm text-text-secondary">No open lost-property tickets.</p>
              ) : (
                lostTickets.map((t) => (
                  <Link
                    key={t.id}
                    href={`/ops/support?ticket=${t.id}`}
                    className="block rounded-[16px] bg-silver/80 px-3 py-2.5 hover:bg-silver"
                  >
                    <p className="text-sm font-medium text-ink">{t.subject}</p>
                    <p className="text-xs text-text-secondary">
                      {t.opener?.fullName || "User"}
                      {t.tripId ? ` · trip ${t.tripId.slice(0, 8)}…` : ""}
                    </p>
                  </Link>
                ))
              )}
            </div>
            <Link href="/ops/support" className="mc-link mt-3 inline-block text-sm">
              Open support queue →
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
