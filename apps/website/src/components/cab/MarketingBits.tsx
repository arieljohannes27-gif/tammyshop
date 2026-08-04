"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return <p className="mc-eyebrow">{children}</p>;
}

export function StoreButtons({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <Link
        href="/register?role=CUSTOMER"
        className="inline-flex h-14 min-w-[168px] items-center justify-center rounded-[18px] bg-mustard px-5 font-display text-sm font-semibold text-ink transition hover:-translate-y-0.5"
      >
        Book a Ride
      </Link>
      <Link
        href="/register?role=DRIVER"
        className="inline-flex h-14 min-w-[168px] items-center justify-center rounded-[18px] border border-white/25 bg-white/10 px-5 font-display text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/15"
      >
        Become a Driver
      </Link>
    </div>
  );
}

export function FaqList({
  items,
}: {
  items: { q: string; a: string }[];
}) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-border rounded-[22px] bg-paper shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} className="px-5 sm:px-6">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-4 py-5 text-left"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
            >
              <span className="font-display text-base font-semibold text-ink sm:text-lg">{item.q}</span>
              <ChevronDown className={cn("h-5 w-5 shrink-0 text-text-muted transition", isOpen && "rotate-180")} />
            </button>
            {isOpen ? <p className="pb-5 text-sm leading-relaxed text-text-secondary sm:text-base">{item.a}</p> : null}
          </div>
        );
      })}
    </div>
  );
}

export function ComingSoonBanner({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <section className="mc-atmosphere">
      <div className="mc-container max-w-3xl px-5 pb-24 pt-20 sm:pt-28">
        <p className="mc-eyebrow">Coming later</p>
        <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{title}</h1>
        <p className="mt-5 mc-lead max-w-xl">{body}</p>
        <p className="mt-4 text-sm text-text-muted">Not live yet. Same MitchellsCAB platform when it launches.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/register?role=CUSTOMER"
            className="inline-flex h-14 items-center justify-center rounded-[18px] bg-mustard px-7 font-display text-base font-semibold text-ink shadow-[0_8px_20px_rgba(255,199,44,0.35)] transition hover:-translate-y-0.5"
          >
            Book a Ride
          </Link>
          <Link
            href="/drivers"
            className="inline-flex h-14 items-center justify-center rounded-[18px] border border-ink/15 bg-paper px-7 font-display text-base font-semibold text-ink transition hover:-translate-y-0.5 hover:bg-silver"
          >
            Become a Driver
          </Link>
        </div>
      </div>
    </section>
  );
}
