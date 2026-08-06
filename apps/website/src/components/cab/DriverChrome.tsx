"use client";

import Link from "next/link";
import { BookOpen, CircleDollarSign, Map, Route, UserRound } from "lucide-react";
import { AppChrome } from "@/components/ds";

const TABS = [
  { href: "/driver", label: "Drive", icon: Map, exact: true },
  { href: "/driver/trips", label: "Trips", icon: Route },
  { href: "/driver/earnings", label: "Earnings", icon: CircleDollarSign },
  { href: "/driver/academy", label: "Academy", icon: BookOpen },
  { href: "/driver/settings", label: "Profile", icon: UserRound },
];

/** DS3 — Driver uses shared AppChrome. */
export function DriverChrome({ children }: { children: React.ReactNode }) {
  return (
    <AppChrome
      homeHref="/driver"
      tabs={TABS}
      topAction={
        <Link
          href="/driver/academy"
          className="inline-flex items-center gap-1.5 rounded-full bg-mustard/25 px-3 py-1.5 text-xs font-semibold text-ink"
          aria-label="Driver Academy"
        >
          <BookOpen className="h-3.5 w-3.5" />
          Academy
        </Link>
      }
    >
      {children}
    </AppChrome>
  );
}
