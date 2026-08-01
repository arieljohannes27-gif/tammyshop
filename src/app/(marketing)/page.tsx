import Link from "next/link";
import { Button } from "@/components/ui";

export default function HomePage() {
  return (
    <div className="cab-gradient min-h-dvh">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-6">
        <span className="text-lg font-bold tracking-tight text-white">MitchellsCAB</span>
        <div className="flex gap-2">
          <Link href="/login">
            <Button variant="ghost" className="text-white">
              Log in
            </Button>
          </Link>
          <Link href="/register">
            <Button size="lg">Get started</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-24 pt-16">
        <p className="text-sm font-medium text-primary">Mitchells Plain · South Africa</p>
        <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight text-white sm:text-6xl">
          Community rides. Verified drivers. Fair fares.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-text-secondary">
          Book a ride in a few taps. Pay cash or PayFast. Drivers keep 90% — we take only 10%.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/register?role=CUSTOMER">
            <Button size="lg">Book a ride</Button>
          </Link>
          <Link href="/register?role=DRIVER">
            <Button size="lg" variant="secondary">
              Drive with us
            </Button>
          </Link>
        </div>

        <section className="mt-20 grid gap-6 sm:grid-cols-3">
          {[
            { t: "Simple booking", d: "Pickup, drop-off, fare estimate, request." },
            { t: "Trusted drivers", d: "Licence, PDP and vehicle checks before going online." },
            { t: "Built to grow", d: "Mitchells Plain today — communities across SA tomorrow." },
          ].map((c) => (
            <div key={c.t} className="rounded-2xl border border-border bg-surface/80 p-6">
              <h2 className="text-lg font-semibold text-white">{c.t}</h2>
              <p className="mt-2 text-sm text-text-secondary">{c.d}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
