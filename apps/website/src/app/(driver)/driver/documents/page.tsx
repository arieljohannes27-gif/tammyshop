"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input, Label, PageHeader, Select } from "@/components/ui";

const TYPE_LABELS: Record<string, string> = {
  LICENCE: "Driver’s licence",
  PDP: "PDP",
  ID: "ID / passport",
  VEHICLE_REG: "Vehicle registration",
  VEHICLE_PHOTO: "Vehicle photo",
};

export default function DriverDocumentsPage() {
  const [driver, setDriver] = useState<any>(null);
  const [checklist, setChecklist] = useState<any[]>([]);
  const [readyForReview, setReadyForReview] = useState(false);
  const [hasVehicle, setHasVehicle] = useState(false);
  const [type, setType] = useState("LICENCE");
  const [file, setFile] = useState<File | null>(null);
  const [make, setMake] = useState("Toyota");
  const [model, setModel] = useState("Corolla");
  const [colour, setColour] = useState("White");
  const [plate, setPlate] = useState("");
  const [rideClass, setRideClass] = useState("SEDAN");
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/v1/driver/documents");
    const data = await res.json();
    if (res.ok) {
      setDriver(data.driver);
      setChecklist(data.checklist || []);
      setReadyForReview(!!data.readyForReview);
      setHasVehicle(!!data.hasVehicle);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function upload() {
    setError(null);
    setOk(null);
    if (!file) {
      setError("Choose a file to upload");
      return;
    }
    if ((type === "VEHICLE_REG" || type === "VEHICLE_PHOTO") && !plate.trim()) {
      setError("Enter your vehicle plate number");
      return;
    }
    setLoading(true);
    try {
      const form = new FormData();
      form.set("type", type);
      form.set("file", file);
      if (type === "VEHICLE_REG" || type === "VEHICLE_PHOTO") {
        form.set("make", make);
        form.set("model", model);
        form.set("colour", colour);
        form.set("plateNumber", plate.trim());
        form.set("rideClass", rideClass);
      }
      const res = await fetch("/api/v1/driver/documents", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setFile(null);
      setOk("Document uploaded for review");
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Documents"
        description={`Status: ${driver?.status || "…"}${driver?.rejectionReason ? ` — ${driver.rejectionReason}` : ""}`}
      />

      <Card elevated className="space-y-3 p-5">
        <h3 className="font-display font-semibold text-ink">Required checklist</h3>
        <ul className="space-y-2">
          {checklist.map((item) => (
            <li key={item.type} className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">{TYPE_LABELS[item.type] || item.type}</span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  item.status === "APPROVED"
                    ? "bg-mustard/35 text-ink"
                    : item.status === "PENDING"
                      ? "bg-silver text-ink"
                      : item.status === "REJECTED"
                        ? "bg-danger/15 text-danger"
                        : "bg-silver text-text-muted"
                }`}
              >
                {item.status === "MISSING" ? "Missing" : item.status}
              </span>
            </li>
          ))}
          <li className="flex items-center justify-between text-sm">
            <span className="text-text-secondary">Active vehicle on profile</span>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                hasVehicle ? "bg-mustard/35 text-ink" : "bg-silver text-text-muted"
              }`}
            >
              {hasVehicle ? "Added" : "Missing"}
            </span>
          </li>
        </ul>
        <p className="text-sm text-text-secondary">
          {readyForReview
            ? "You’re ready for admin review. You can’t go online until approved."
            : "Upload licence, PDP, ID and vehicle registration (with plate) to complete setup."}
        </p>
      </Card>

      <Card className="space-y-3 p-5">
        <h3 className="font-display font-semibold text-ink">Upload a document</h3>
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
          <Label>File</Label>
          <Input
            className="mt-1"
            type="file"
            accept="image/*,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>
        {(type === "VEHICLE_REG" || type === "VEHICLE_PHOTO") && (
          <>
            <div>
              <Label>Vehicle type</Label>
              <Select className="mt-1" value={rideClass} onChange={(e) => setRideClass(e.target.value)}>
                <option value="HATCHBACK">Hatchback (small · up to 4)</option>
                <option value="SEDAN">Sedan (everyday · up to 4)</option>
                <option value="SEVEN_SEATER">7-seater (group · up to 7)</option>
              </Select>
              <p className="mt-1 text-xs text-text-muted">Luxury opens later when the fleet is ready.</p>
            </div>
            <Input placeholder="Make" value={make} onChange={(e) => setMake(e.target.value)} />
            <Input placeholder="Model" value={model} onChange={(e) => setModel(e.target.value)} />
            <Input placeholder="Colour" value={colour} onChange={(e) => setColour(e.target.value)} />
            <Input placeholder="Plate" value={plate} onChange={(e) => setPlate(e.target.value)} />
          </>
        )}
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {ok ? <p className="text-sm text-success">{ok}</p> : null}
        <Button onClick={upload} disabled={loading}>
          {loading ? "Uploading…" : "Submit document"}
        </Button>
      </Card>

      {(driver?.documents || []).map((d: any) => (
        <Card key={d.id} className="p-4">
          <p className="font-medium text-ink">
            {TYPE_LABELS[d.type] || d.type} · {d.status}
          </p>
          <p className="text-sm text-text-secondary">{d.fileName}</p>
        </Card>
      ))}
    </div>
  );
}
