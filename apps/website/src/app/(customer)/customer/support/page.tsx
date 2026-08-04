"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Card, Input, Textarea, Label, PageHeader } from "@/components/ui";

export default function SupportPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/v1/support/tickets");
    const data = await res.json();
    if (res.ok) setTickets(data.tickets || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function create() {
    setError(null);
    if (!subject.trim() || !body.trim()) {
      setError("Add a subject and message");
      return;
    }
    const res = await fetch("/api/v1/support/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, body }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Could not open ticket");
      return;
    }
    setSubject("");
    setBody("");
    load();
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Help" description="Open a ticket — we’ll reply here. For emergencies call 10111." />

      <Card elevated className="space-y-3 p-5">
        <div>
          <Label>Subject</Label>
          <Input className="mt-1" value={subject} onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div>
          <Label>Message</Label>
          <Textarea className="mt-1" value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button onClick={create}>Open ticket</Button>
      </Card>

      {tickets.map((t) => (
        <Card key={t.id} className="p-4">
          <button type="button" className="w-full text-left" onClick={() => setOpenId(openId === t.id ? null : t.id)}>
            <p className="font-medium text-ink">{t.subject}</p>
            <p className="text-sm text-text-secondary">
              {t.status} · {new Date(t.createdAt).toLocaleString()}
            </p>
          </button>
          {openId === t.id ? (
            <div className="mt-3 space-y-2 border-t border-border pt-3">
              {(t.messages || []).map((m: any) => (
                <div key={m.id} className="rounded-[14px] bg-silver px-3 py-2 text-sm">
                  <p className="text-xs text-text-muted">{new Date(m.createdAt).toLocaleString()}</p>
                  <p className="mt-1 text-ink">{m.body}</p>
                </div>
              ))}
              {!t.messages?.length ? <p className="text-sm text-text-muted">No messages yet.</p> : null}
            </div>
          ) : null}
        </Card>
      ))}

      <p className="text-center text-sm text-text-muted">
        Or email{" "}
        <a className="mc-link" href="mailto:support@mitchellscab.co.za">
          support@mitchellscab.co.za
        </a>
      </p>
      <p className="text-center text-xs text-text-muted">
        <Link href="/safety" className="mc-link">
          Safety & support info
        </Link>
      </p>
    </div>
  );
}
