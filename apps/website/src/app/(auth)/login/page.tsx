"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { Button, Card, Input, Label, Skeleton } from "@/components/ui";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [email, setEmail] = useState("customer@mitchellscab.co.za");
  const [password, setPassword] = useState("Demo1234!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.push(next || data.redirect || "/customer");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setLoading(false);
    }
  }

  return (
    <div className="mc-atmosphere flex min-h-dvh items-center justify-center px-4 py-10">
      <Card elevated className="w-full max-w-md p-7">
        <Link href="/" className="font-display text-sm font-bold text-ink">
          MitchellsCAB
        </Link>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">Welcome back</h1>
        <p className="mt-1 text-sm text-text-secondary">Log in to continue</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <Label>Email</Label>
            <Input className="mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <Label>Password</Label>
            <Input
              className="mt-1"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button className="w-full" size="lg" disabled={loading}>
            {loading ? "Signing in…" : "Log in"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-text-secondary">
          No account?{" "}
          <Link href="/register" className="mc-link">
            Book Ride
          </Link>
        </p>
        <div className="mt-4 rounded-[16px] bg-silver p-3 text-xs text-text-muted">
          Demo: customer@ / driver@ / admin@mitchellscab.co.za — Demo1234! (admin: AdminDemo2026!)
        </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center"><Skeleton className="h-80 w-full max-w-md" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
