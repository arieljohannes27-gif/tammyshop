"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input, Label, Select } from "@/components/ui";

export default function DriverDocumentsPage() {
  const [driver, setDriver] = useState<any>(null);
  const [type, setType] = useState("LICENCE");
  const [fileName, setFileName] = useState("document.pdf");
  const [make, setMake] = useState("Toyota");
  const [model, setModel] = useState("Corolla");
  const [colour, setColour] = useState("White");
  const [plate, setPlate] = useState("");

  async function load() {
    const res = await fetch("/api/v1/driver/documents");
    const data = await res.json();
    if (res.ok) setDriver(data.driver);
  }

  useEffect(() => {
    load();
  }, []);

  async function upload() {
    await fetch("/api/v1/driver/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        fileName,
        storagePath: `drivers/${driver?.id || "new"}/${fileName}`,
        vehicle:
          type === "VEHICLE_REG" || type === "VEHICLE_PHOTO"
            ? { make, model, colour, plateNumber: plate || "CA 000-000" }
            : undefined,
      }),
    });
    load();
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-5">
        <h2 className="text-xl font-semibold text-white">Documents</h2>
        <p className="text-sm text-text-secondary">
          Status: {driver?.status || "…"} — upload licence, PDP, ID and vehicle details for approval.
        </p>
        <div>
          <Label>Type</Label>
          <Select className="mt-1" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="LICENCE">Driver&apos;s licence</option>
            <option value="PDP">PDP</option>
            <option value="ID">ID</option>
            <option value="VEHICLE_REG">Vehicle registration</option>
            <option value="VEHICLE_PHOTO">Vehicle photo</option>
          </Select>
        </div>
        <div>
          <Label>File name</Label>
          <Input className="mt-1" value={fileName} onChange={(e) => setFileName(e.target.value)} />
        </div>
        {(type === "VEHICLE_REG" || type === "VEHICLE_PHOTO") && (
          <>
            <Input placeholder="Make" value={make} onChange={(e) => setMake(e.target.value)} />
            <Input placeholder="Model" value={model} onChange={(e) => setModel(e.target.value)} />
            <Input placeholder="Colour" value={colour} onChange={(e) => setColour(e.target.value)} />
            <Input placeholder="Plate" value={plate} onChange={(e) => setPlate(e.target.value)} />
          </>
        )}
        <Button onClick={upload}>Submit document</Button>
      </Card>
      {(driver?.documents || []).map((d: any) => (
        <Card key={d.id} className="p-4">
          <p className="font-medium text-white">
            {d.type} · {d.status}
          </p>
          <p className="text-sm text-text-secondary">{d.fileName}</p>
        </Card>
      ))}
    </div>
  );
}
