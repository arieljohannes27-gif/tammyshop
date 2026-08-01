"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button, Card, Input, Label } from "@/components/ui";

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
    <div className="cab-gradient flex min-h-dvh items-center justify-center px-4 py-10">
      <Card elevated className="w-full max-w-md p-6">
        <h1 className="text-2xl font-bold text-white">Create account</h1>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {(["CUSTOMER", "DRIVER"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`rounded-xl border px-3 py-3 text-sm font-medium ${
                role === r ? "border-primary bg-primary/20 text-white" : "border-border text-text-secondary"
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
            {loading ? "Creating…" : "Create account"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-text-secondary">
          Have an account?{" "}
          <Link href="/login" className="text-primary">
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
