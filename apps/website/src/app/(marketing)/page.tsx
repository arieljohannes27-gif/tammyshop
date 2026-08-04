"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui";
import { PhoneMockup } from "@/components/cab/PhoneMockup";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

function Chapter({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px", amount: 0.2 }}
      transition={{ duration: 0.65, ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** CSS mount fade — never leaves hero stuck at opacity 0. */
function HeroReveal({
  children,
  className,
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setOn(true), delayMs);
    return () => window.clearTimeout(id);
  }, [delayMs]);

  return (
    <div
      className={cn(
        "transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
        on ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * B6 — Home cinema.
 * Brand · one idea · phone as product hero · scroll chapters.
 * See docs/operating-system/B6-HOME-CINEMA.md
 */
export default function HomePage() {
  return (
    <div>
      {/* Chapter 1 — Product (calm first viewport) */}
      <section className="mc-atmosphere relative overflow-hidden">
        <div className="mc-container grid items-center gap-14 px-5 pb-28 pt-16 sm:pb-32 sm:pt-20 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20 lg:pb-36 lg:pt-24">
          <div className="relative z-10 max-w-lg">
            <HeroReveal>
              <h1 className="font-display text-[2.4rem] font-extrabold leading-[1.05] tracking-[-0.055em] text-ink sm:text-5xl lg:text-[3.25rem]">
                Getting there just got easier.
              </h1>
            </HeroReveal>

            <HeroReveal delayMs={90}>
              <p className="mt-6 max-w-sm text-base leading-relaxed text-text-secondary sm:text-lg">
                Local rides. Clear fares. Verified drivers.
              </p>
            </HeroReveal>

            <HeroReveal delayMs={180}>
              <div className="mt-12 flex flex-wrap gap-3">
                <Link href="/register?role=CUSTOMER">
                  <Button size="lg">Book a Ride</Button>
                </Link>
                <Link href="/register?role=DRIVER">
                  <Button size="lg" variant="secondary">
                    Become a Driver
                  </Button>
                </Link>
              </div>
            </HeroReveal>
          </div>

          <div className="relative flex justify-center lg:justify-end lg:pt-4">
            <PhoneMockup />
          </div>
        </div>
      </section>

      {/* Chapter 2 — Operate */}
      <section className="mc-section bg-paper">
        <div className="mc-container max-w-2xl">
          <Chapter>
            <p className="mc-eyebrow">Operate</p>
            <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Built on what we operate.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-text-secondary sm:text-xl">
              Document-verified drivers. Fare before you confirm. Live tracking on every trip.
              SafeJourney™ lets people you trust follow along — with Share Journey and Emergency when
              you need them.
            </p>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium">
              <Link href="/safety" className="mc-link">
                SafeJourney™ & safety
              </Link>
              <Link href="/about" className="mc-link">
                About
              </Link>
            </div>
          </Chapter>
        </div>
      </section>

      {/* Chapter 3 — Fairness */}
      <section className="mc-section bg-silver">
        <div className="mc-container max-w-2xl">
          <Chapter>
            <p className="mc-eyebrow">Fairness</p>
            <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Drivers keep 90%.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-text-secondary sm:text-xl">
              Transparent earnings. Clear tools. Built so the people who drive our communities can
              build a living — not chase a mystery cut.
            </p>
            <div className="mt-10">
              <Link href="/drivers" className="mc-link">
                Drive with us
              </Link>
            </div>
          </Chapter>
        </div>
      </section>

      {/* Chapter 4 — Close */}
      <section className="mc-section bg-paper">
        <div className="mc-container text-center">
          <Chapter>
            <h2 className="mx-auto max-w-xl font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Ready when you are.
            </h2>
            <p className="mx-auto mt-6 max-w-md text-lg text-text-secondary sm:text-xl">
              Book a ride — or start driving and keep 90% of every fare.
            </p>
            <div className="mt-12 flex flex-wrap justify-center gap-3">
              <Link href="/register?role=CUSTOMER">
                <Button size="lg">Book a Ride</Button>
              </Link>
              <Link href="/drivers">
                <Button size="lg" variant="secondary">
                  Become a Driver
                </Button>
              </Link>
            </div>
          </Chapter>
        </div>
      </section>
    </div>
  );
}
