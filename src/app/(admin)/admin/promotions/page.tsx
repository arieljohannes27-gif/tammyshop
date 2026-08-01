"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input } from "@/components/ui";

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [code, setCode] = useState("");
  const [communityId, setCommunityId] = useState("");

  async function load() {
    const [p, c] = await Promise.all([
      fetch("/api/v1/admin/promotions").then((r) => r.json()),
      fetch("/api/v1/communities").then((r) => r.json()),
    ]);
    setPromotions(p.promotions || []);
    setCommunityId(c.communities?.[0]?.id || "");
  }

  useEffect(() => {
    load();
  }, []);

  async function create() {
    await fetch("/api/v1/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        communityId,
        code,
        discountPercent: 10,
        description: "Admin promo",
      }),
    });
    setCode("");
    load();
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap gap-2 p-4">
        <Input placeholder="CODE" value={code} onChange={(e) => setCode(e.target.value)} />
        <Button onClick={create}>Create 10% promo</Button>
      </Card>
      {promotions.map((p) => (
        <Card key={p.id} className="p-4">
          <p className="font-medium text-white">{p.code}</p>
          <p className="text-sm text-text-secondary">
            {p.discountPercent ? `${p.discountPercent}%` : ""} {p.description}
          </p>
        </Card>
      ))}
    </div>
  );
}
