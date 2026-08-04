"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button, Card, Input, Label, Skeleton } from "@/components/ui";

function RegisterForm() {
  const router = useRouter();
  const roleParam = useSearchParams().get("role");
  const [role, setRole] = useState<"CUSTOMER" | "DRIVER">(
    roleParam === "DRIVER" ? "DRIVER" : "CUSTOMER",
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      router.push(data.redirect || "/customer");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
      setLoading(false);
    }
  }

  return (
    <div className="mc-atmosphere flex min-h-dvh items-center justify-center px-4 py-10">
      <Card elevated className="w-full max-w-md p-7">
        <Link href="/" className="font-display text-sm font-bold text-ink">
          MitchellsCAB
        </Link>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">
          {role === "DRIVER" ? "Become a Driver" : "Book Ride"}
        </h1>
        <p className="mt-1 text-sm text-text-secondary">Just what we need to get you started</p>

        <div className="mt-5 grid grid-cols-2 gap-2">
          {(["CUSTOMER", "DRIVER"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`rounded-[16px] border px-3 py-3 text-sm font-medium transition ${
                role === r
                  ? "border-mustard bg-mustard/30 text-ink"
                  : "border-border text-text-secondary hover:bg-silver"
              }`}
            >
              {r === "CUSTOMER" ? "I need a ride" : "I want to drive"}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <Label>Full name</Label>
            <Input className="mt-1" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </div>
          <div>
            <Label>Email</Label>
            <Input className="mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <Label>Phone</Label>
            <Input className="mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <Label>Password</Label>
            <Input
              className="mt-1"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button className="w-full" size="lg" disabled={loading}>
            {loading ? "Creating…" : role === "DRIVER" ? "Become a Driver" : "Continue"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-text-secondary">
          Already have an account?{" "}
          <Link href="/login" className="mc-link">
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center"><Skeleton className="h-96 w-full max-w-md" /></div>}>
      <RegisterForm />
    </Suspense>
  );
}
