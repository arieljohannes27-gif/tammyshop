"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input, Label, PageHeader } from "@/components/ui";
import { PlaceField, type SelectedPlace } from "@/components/cab/PlaceField";

type TrustedContact = {
  id?: string;
  name: string;
  phone: string;
  relation?: string | null;
  notifyTrips?: boolean;
};

export default function FavouritesPage() {
  const [favourites, setFavourites] = useState<any[]>([]);
  const [kind, setKind] = useState<"HOME" | "WORK" | "SCHOOL" | "CUSTOM">("HOME");
  const [label, setLabel] = useState("Home");
  const [place, setPlace] = useState<SelectedPlace | null>(null);
  const [contacts, setContacts] = useState<TrustedContact[]>([
    { name: "", phone: "", relation: "", notifyTrips: true },
  ]);
  const [disclaimer, setDisclaimer] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  async function load() {
    const [favRes, tcRes] = await Promise.all([
      fetch("/api/v1/customer/favourites"),
      fetch("/api/v1/customer/trusted-contacts"),
    ]);
    const favData = await favRes.json();
    if (favRes.ok) setFavourites(favData.favourites || []);

    if (tcRes.ok) {
      const tcData = await tcRes.json();
      setDisclaimer(tcData.disclaimer || null);
      if (tcData.contacts?.length) {
        setContacts(
          tcData.contacts.map((c: TrustedContact) => ({
            name: c.name,
            phone: c.phone,
            relation: c.relation || "",
            notifyTrips: c.notifyTrips !== false,
          })),
        );
      }
    } else {
      // Fallback to legacy emergency if SafeJourney API unavailable
      const emRes = await fetch("/api/v1/customer/emergency");
      const emData = await emRes.json();
      if (emRes.ok && emData.emergency?.phone) {
        setContacts([
          {
            name: emData.emergency.name || "",
            phone: emData.emergency.phone || "",
            relation: "Emergency",
            notifyTrips: true,
          },
        ]);
      }
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function add() {
    if (!place) return;
    await fetch("/api/v1/customer/favourites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: kind === "CUSTOM" ? label : kind === "HOME" ? "Home" : kind === "WORK" ? "Work" : "School",
        kind,
        address: place.address,
        lat: place.lat,
        lng: place.lng,
      }),
    });
    setPlace(null);
    setSaved("Place saved");
    load();
  }

  async function saveContacts() {
    const cleaned = contacts
      .map((c) => ({
        name: c.name.trim(),
        phone: c.phone.trim(),
        relation: c.relation?.trim() || null,
        notifyTrips: c.notifyTrips !== false,
      }))
      .filter((c) => c.name && c.phone);
    if (!cleaned.length) {
      setSaved("Add at least one trusted contact");
      return;
    }
    const res = await fetch("/api/v1/customer/trusted-contacts", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contacts: cleaned }),
    });
    if (!res.ok) {
      const d = await res.json();
      setSaved(d.error || "Could not save trusted contacts");
      return;
    }
    setSaved("SafeJourney trusted contacts saved");
    load();
  }

  function updateContact(i: number, patch: Partial<TrustedContact>) {
    setContacts((prev) => prev.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Your places"
        description="Saved spots for faster booking, plus SafeJourney™ trusted contacts."
      />

      <Card elevated className="space-y-3 p-6">
        <h3 className="font-display font-semibold text-ink">Save a place</h3>
        <div className="grid grid-cols-4 gap-2">
          {(["HOME", "WORK", "SCHOOL", "CUSTOM"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setKind(k);
                if (k === "HOME") setLabel("Home");
                if (k === "WORK") setLabel("Work");
                if (k === "SCHOOL") setLabel("School");
              }}
              className={`rounded-xl px-2 py-2 text-xs font-semibold ${
                kind === k ? "bg-mustard text-ink" : "bg-silver text-text-secondary"
              }`}
            >
              {k === "HOME" ? "Home" : k === "WORK" ? "Work" : k === "SCHOOL" ? "School" : "Custom"}
            </button>
          ))}
        </div>
        {kind === "CUSTOM" ? (
          <div>
            <Label>Name</Label>
            <Input className="mt-1" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Mom’s house" />
          </div>
        ) : null}
        <PlaceField label="Address" value={place} onChange={setPlace} placeholder="Search destination…" />
        <Button onClick={add} disabled={!place}>
          Save {kind === "HOME" ? "Home" : kind === "WORK" ? "Work" : kind === "SCHOOL" ? "School" : "place"}
        </Button>
      </Card>

      {favourites.map((f) => (
        <Card key={f.id} className="p-4">
          <p className="font-medium text-ink">
            {f.label}
            {f.kind && f.kind !== "CUSTOM" ? (
              <span className="ml-2 text-xs font-semibold text-text-muted">{f.kind}</span>
            ) : null}
          </p>
          <p className="text-sm text-text-secondary">{f.address}</p>
        </Card>
      ))}

      <Card elevated className="space-y-4 p-6">
        <div>
          <p className="mc-live text-sm">SafeJourney™</p>
          <h3 className="mt-1 font-display font-semibold text-ink">Trusted contacts</h3>
          <p className="mt-1 text-sm text-text-secondary">
            Add people who can get live trip updates (assigned, arrived, completed) and a call button on your trip.
          </p>
        </div>

        {contacts.map((c, i) => (
          <div key={i} className="space-y-2 rounded-[16px] bg-silver p-4">
            <div>
              <Label>Name</Label>
              <Input
                className="mt-1"
                value={c.name}
                onChange={(e) => updateContact(i, { name: e.target.value })}
                placeholder="Someone you trust"
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                className="mt-1"
                value={c.phone}
                onChange={(e) => updateContact(i, { phone: e.target.value })}
                placeholder="+27…"
              />
            </div>
            <div>
              <Label>Relation (optional)</Label>
              <Input
                className="mt-1"
                value={c.relation || ""}
                onChange={(e) => updateContact(i, { relation: e.target.value })}
                placeholder="Parent, spouse…"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-text-secondary">
              <input
                type="checkbox"
                checked={c.notifyTrips !== false}
                onChange={(e) => updateContact(i, { notifyTrips: e.target.checked })}
              />
              Notify on assigned / arrived / completed
            </label>
            {contacts.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setContacts((prev) => prev.filter((_, idx) => idx !== i))}
              >
                Remove
              </Button>
            ) : null}
          </div>
        ))}

        {contacts.length < 5 ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              setContacts((prev) => [...prev, { name: "", phone: "", relation: "", notifyTrips: true }])
            }
          >
            Add another contact
          </Button>
        ) : null}

        <Button onClick={saveContacts}>Save trusted contacts</Button>
        {disclaimer ? <p className="text-xs leading-relaxed text-text-muted">{disclaimer}</p> : null}
      </Card>

      {saved ? <p className="text-sm text-success">{saved}</p> : null}
    </div>
  );
}
