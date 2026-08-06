"use client";

import { Heart, HelpCircle, Map, Route } from "lucide-react";
import { AppChrome } from "@/components/ds";

const TABS = [
  { href: "/customer", label: "Book", icon: Map, exact: true },
  { href: "/customer/trips", label: "Rides", icon: Route },
  { href: "/customer/favourites", label: "Places", icon: Heart },
  { href: "/customer/support", label: "Help", icon: HelpCircle },
];

/** DS3 — Customer uses shared AppChrome (thumb-first). */
export function CustomerChrome({ children }: { children: React.ReactNode }) {
  return (
    <AppChrome homeHref="/customer" tabs={TABS}>
      {children}
    </AppChrome>
  );
}
