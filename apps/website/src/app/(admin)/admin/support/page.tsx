"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Card, Textarea } from "@/components/ui";

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [filter, setFilter] = useState<"OPEN" | "ALL">("OPEN");
  const [selected, setSelected] = useState<string | null>(null);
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

  const visible = useMemo(() => {
    if (filter === "OPEN") {
      return tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS");
    }
    return tickets;
  }, [tickets, filter]);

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
          <h2 className="font-display text-2xl font-bold text-ink">Support triage</h2>
          <p className="mt-1 text-sm text-text-secondary">Reply, move status, close — daily queue.</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant={filter === "OPEN" ? "primary" : "secondary"} onClick={() => setFilter("OPEN")}>
            Open (
            {tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS").length})
          </Button>
          <Button size="sm" variant={filter === "ALL" ? "primary" : "secondary"} onClick={() => setFilter("ALL")}>
            All
          </Button>
        </div>
      </div>

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          {visible.map((t) => (
            <button key={t.id} type="button" className="w-full text-left" onClick={() => setSelected(t.id)}>
              <Card
                className={`p-4 transition ${selected === t.id ? "border-mustard bg-mustard/10" : "hover:bg-silver/60"}`}
              >
                <p className="font-medium text-ink">{t.subject}</p>
                <p className="text-sm text-text-secondary">
                  {t.status} · {t.opener?.fullName || "User"} · {new Date(t.createdAt).toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-text-muted">{t.messages?.length || 0} messages</p>
              </Card>
            </button>
          ))}
          {!visible.length ? (
            <Card className="p-6 text-center text-sm text-text-secondary">Queue clear.</Card>
          ) : null}
        </div>

        <div>
          {active ? (
            <Card elevated className="space-y-4 p-5">
              <div>
                <p className="font-display text-lg font-bold text-ink">{active.subject}</p>
                <p className="text-sm text-text-secondary">
                  {active.status} · {active.opener?.fullName} · {active.opener?.email}
                </p>
              </div>
              <div className="max-h-72 space-y-2 overflow-y-auto">
                {(active.messages || []).map((m: any) => (
                  <div key={m.id} className="rounded-[14px] bg-silver px-3 py-2 text-sm">
                    <p className="text-xs text-text-muted">
                      {m.senderId === active.openerId ? active.opener?.fullName || "Customer" : "Support"} ·{" "}
                      {new Date(m.createdAt).toLocaleString()}
                    </p>
                    <p className="mt-1 text-ink">{m.body}</p>
                  </div>
                ))}
              </div>
              <Textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Reply to customer…"
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => updateTicket(active.id, { body: reply, status: "IN_PROGRESS" })}
                  disabled={!reply.trim()}
                >
                  Send reply
                </Button>
                <Button variant="secondary" onClick={() => updateTicket(active.id, { status: "IN_PROGRESS" })}>
                  Mark in progress
                </Button>
                <Button variant="secondary" onClick={() => updateTicket(active.id, { status: "RESOLVED" })}>
                  Resolve
                </Button>
                <Button variant="danger" onClick={() => updateTicket(active.id, { status: "CLOSED" })}>
                  Close
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-6 text-center text-sm text-text-secondary">Select a ticket to triage.</Card>
          )}
        </div>
      </div>
    </div>
  );
}
