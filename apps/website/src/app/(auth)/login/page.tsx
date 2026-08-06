"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { BrandLogo } from "@/components/cab/BrandLogo";
import { Button, Input, Label, Skeleton } from "@/components/ui";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.08 + i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="relative min-h-dvh overflow-hidden bg-ink text-paper">
      {/* Full-bleed brand plane */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 20% 15%, rgba(255,199,44,0.22), transparent 55%), radial-gradient(ellipse 60% 40% at 85% 80%, rgba(255,255,255,0.06), transparent 50%), linear-gradient(165deg, #111111 0%, #1a1a1a 45%, #0c0c0c 100%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse 70% 60% at 30% 40%, black, transparent)",
        }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-mustard/20 blur-3xl"
        animate={{ opacity: [0.35, 0.55, 0.35], scale: [1, 1.06, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative mx-auto flex min-h-dvh w-full max-w-6xl flex-col lg:flex-row">
        {/* Brand column — hero signal */}
        <section className="flex flex-1 flex-col justify-between px-6 pb-8 pt-10 sm:px-10 lg:px-14 lg:py-14">
          <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show">
            <BrandLogo href="/" invert className="h-9" />
          </motion.div>

          <div className="my-12 max-w-lg lg:my-0">
            <motion.p
              custom={1}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-mustard"
            >
              Community mobility
            </motion.p>
            <motion.h1
              custom={2}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              className="mt-4 font-display text-[2.35rem] font-extrabold leading-[1.05] tracking-[-0.05em] text-paper sm:text-5xl lg:text-[3.35rem]"
            >
              Mitchells
              <span className="text-mustard">CAB</span>
            </motion.h1>
            <motion.p
              custom={3}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              className="mt-5 max-w-md text-base leading-relaxed text-white/65 sm:text-lg"
            >
              Faster. Safer. Easier. Sign in to book, drive, or manage your journeys.
            </motion.p>
          </div>

          <motion.p
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="hidden text-sm text-white/40 lg:block"
          >
            Trusted rides for Cape Town communities
          </motion.p>
        </section>

        {/* Form column — interaction surface */}
        <section className="flex flex-1 items-end justify-center px-4 pb-8 sm:px-8 lg:items-center lg:px-12 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[420px] rounded-[28px] border border-white/10 bg-paper p-7 text-ink shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:p-9"
          >
            <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
              Sign in
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">
              Welcome back
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Enter your details to continue to your account.
            </p>

            <form onSubmit={onSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[13px] font-medium text-ink">
                  Email
                </Label>
                <Input
                  id="email"
                  className="h-14 border-border/80 bg-silver/60 text-[15px] transition-colors placeholder:text-text-muted/80 focus:bg-paper"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="password" className="text-[13px] font-medium text-ink">
                    Password
                  </Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-text-secondary transition hover:text-ink"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    className="h-14 border-border/80 bg-silver/60 pr-12 text-[15px] transition-colors placeholder:text-text-muted/80 focus:bg-paper"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-text-muted transition hover:bg-silver hover:text-ink"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error ? (
                <motion.p
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger"
                  role="alert"
                >
                  {error}
                </motion.p>
              ) : null}

              <Button
                type="submit"
                className="mt-1 w-full transition-transform"
                size="lg"
                disabled={loading || !email || !password}
              >
                {loading ? "Signing in…" : "Continue"}
              </Button>
            </form>

            <p className="mt-7 text-center text-sm text-text-secondary">
              New here?{" "}
              <Link href="/register" className="font-semibold text-ink underline-offset-2 transition hover:underline">
                Create an account
              </Link>
            </p>
          </motion.div>
        </section>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-ink">
          <Skeleton className="h-96 w-full max-w-md rounded-[28px]" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
