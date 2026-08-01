"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input, Textarea, Label } from "@/components/ui";

export default function SupportPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  async function load() {
    const res = await fetch("/api/v1/support/tickets");
    const data = await res.json();
    if (res.ok) setTickets(data.tickets);
  }

  useEffect(() => {
    load();
  }, []);

  async function create() {
    await fetch("/api/v1/support/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, body }),
    });
    setSubject("");
    setBody("");
    load();
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-5">
        <h2 className="text-xl font-semibold text-white">Support</h2>
        <div>
          <Label>Subject</Label>
          <Input className="mt-1" value={subject} onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div>
          <Label>Message</Label>
          <Textarea className="mt-1" value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        <Button onClick={create}>Open ticket</Button>
      </Card>
      {tickets.map((t) => (
        <Card key={t.id} className="p-4">
          <p className="font-medium text-white">{t.subject}</p>
          <p className="text-sm text-text-secondary">{t.status}</p>
        </Card>
      ))}
    </div>
  );
}
