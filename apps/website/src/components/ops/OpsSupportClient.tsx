"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button, Textarea } from "@/components/ui";
import { EmptyState, StatusChip } from "@/components/ds";

type Ticket = {
  id: string;
  subject: string;
  status: string;
  tripId?: string | null;
  createdAt: string;
  opener?: { fullName?: string; email?: string; phone?: string; role?: string };
  messages?: { id: string; body: string; createdAt: string; senderId: string }[];
};

export function OpsSupportClient() {
  const searchParams = useSearchParams();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filter, setFilter] = useState<"OPEN" | "ALL">("OPEN");
  const [selected, setSelected] = useState<string | null>(searchParams.get("ticket"));
  const [reply, setReply] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/v1/support/tickets");
    const data = await res.json();
    if (res.ok) setTickets(data.tickets || []);
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const ticket = searchParams.get("ticket");
    if (ticket) setSelected(ticket);
  }, [searchParams]);

  const visible = useMemo(() => {
    let list = tickets;
    const tripFilter = searchParams.get("trip");
    if (tripFilter) {
      list = list.filter((t) => t.tripId === tripFilter);
    }
    if (filter === "OPEN") {
      return list.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS");
    }
    return list;
  }, [tickets, filter, searchParams]);

  const active = tickets.find((t) => t.id === selected) || null;

  async function updateTicket(id: string, payload: { status?: string; body?: string }) {
    setError(null);
    const res = await fetch(`/api/v1/support/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Update failed");
      return;
    }
    setReply("");
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/ops" className="text-sm text-text-secondary hover:text-ink">
            ← Live board
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-ink">Support</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Reply and close tickets from Dispatch — SOS and lost property included.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={filter === "OPEN" ? "primary" : "secondary"}
            onClick={() => setFilter("OPEN")}
          >
            Open (
            {tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS").length})
          </Button>
          <Button
            size="sm"
            variant={filter === "ALL" ? "primary" : "secondary"}
            onClick={() => setFilter("ALL")}
          >
            All
          </Button>
        </div>
      </div>

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          {!visible.length ? (
            <EmptyState
              title="No tickets here"
              detail="New SOS and lost-property reports will land in this queue."
            />
          ) : (
            visible.map((t) => (
              <button
                key={t.id}
                type="button"
                className="w-full text-left"
                onClick={() => setSelected(t.id)}
              >
                <div
                  className={`rounded-[18px] border p-4 transition ${
                    selected === t.id
                      ? "border-mustard bg-mustard/10"
                      : "border-border/60 bg-paper hover:bg-silver/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-ink">{t.subject}</p>
                    <StatusChip
                      tone={
                        t.status === "OPEN"
                          ? "danger"
                          : t.status === "IN_PROGRESS"
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {t.status.replace(/_/g, " ")}
                    </StatusChip>
                  </div>
                  <p className="mt-1 text-sm text-text-secondary">
                    {t.opener?.fullName || "User"} · {new Date(t.createdAt).toLocaleString()}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="rounded-[22px] border border-border/60 bg-paper p-4 shadow-[0_8px_30px_rgba(17,17,17,0.05)]">
          {!active ? (
            <EmptyState
              title="Select a ticket"
              detail="Choose a ticket on the left to read and reply."
            />
          ) : (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">{active.subject}</h2>
                <p className="mt-1 text-sm text-text-secondary">
                  {active.opener?.fullName}
                  {active.opener?.phone ? ` · ${active.opener.phone}` : ""}
                  {active.tripId ? ` · trip ${active.tripId.slice(0, 8)}…` : ""}
                </p>
              </div>
              <div className="max-h-80 space-y-2 overflow-auto">
                {(active.messages || []).map((m) => (
                  <div key={m.id} className="rounded-[14px] bg-silver px-3 py-2 text-sm text-ink">
                    <p>{m.body}</p>
                    <p className="mt-1 text-[11px] text-text-muted">
                      {new Date(m.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
              <Textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Write a reply…"
                rows={3}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={!reply.trim()}
                  onClick={() => updateTicket(active.id, { body: reply.trim() })}
                >
                  Send reply
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => updateTicket(active.id, { status: "IN_PROGRESS" })}
                >
                  Mark in progress
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => updateTicket(active.id, { status: "RESOLVED" })}
                >
                  Resolve
                </Button>
                {active.opener?.phone ? (
                  <a href={`tel:${active.opener.phone.replace(/\s+/g, "")}`}>
                    <Button size="sm" variant="secondary">
                      Call
                    </Button>
                  </a>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
