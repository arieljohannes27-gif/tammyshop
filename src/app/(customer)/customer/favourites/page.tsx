"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input, Label } from "@/components/ui";

export default function FavouritesPage() {
  const [favourites, setFavourites] = useState<any[]>([]);
  const [label, setLabel] = useState("Home");
  const [address, setAddress] = useState("");

  async function load() {
    const res = await fetch("/api/v1/customer/favourites");
    const data = await res.json();
    if (res.ok) setFavourites(data.favourites);
  }

  useEffect(() => {
    load();
  }, []);

  async function add() {
    await fetch("/api/v1/customer/favourites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label,
        address,
        lat: -34.0506,
        lng: 18.6181,
      }),
    });
    setAddress("");
    load();
  }

  async function saveEmergency() {
    await fetch("/api/v1/customer/emergency", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emergencyName: "Emergency", emergencyPhone: "+27820000099" }),
    });
    alert("Emergency contact saved");
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-5">
        <h2 className="text-xl font-semibold text-white">Favourite places</h2>
        <div>
          <Label>Label</Label>
          <Input className="mt-1" value={label} onChange={(e) => setLabel(e.target.value)} />
        </div>
        <div>
          <Label>Address</Label>
          <Input className="mt-1" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <Button onClick={add}>Save favourite</Button>
      </Card>
      {favourites.map((f) => (
        <Card key={f.id} className="p-4">
          <p className="font-medium text-white">{f.label}</p>
          <p className="text-sm text-text-secondary">{f.address}</p>
        </Card>
      ))}
      <Button variant="secondary" onClick={saveEmergency}>
        Set emergency contact
      </Button>
    </div>
  );
}
