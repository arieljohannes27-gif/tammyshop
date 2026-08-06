"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  CircleDollarSign,
  Map,
  Route,
  UserRound,
} from "lucide-react";
import { BrandLogo } from "@/components/cab/BrandLogo";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/driver", label: "Drive", icon: Map },
  { href: "/driver/trips", label: "Trips", icon: Route },
  { href: "/driver/earnings", label: "Earnings", icon: CircleDollarSign },
  { href: "/driver/academy", label: "Academy", icon: BookOpen },
  { href: "/driver/settings", label: "Profile", icon: UserRound },
] as const;

/** P6 — thumb-first driver chrome with Academy. */
export function DriverChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-dvh bg-silver text-ink">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-paper/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-3">
          <BrandLogo href="/driver" className="h-7" />
          <div className="flex items-center gap-1">
            <Link
              href="/driver/academy"
              className="inline-flex items-center gap-1.5 rounded-full bg-mustard/25 px-3 py-1.5 text-xs font-semibold text-ink"
              aria-label="Driver Academy"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Academy
            </Link>
            <Button variant="ghost" size="sm" onClick={logout}>
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 pb-28 pt-5">{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
        aria-label="Driver"
      >
        <div className="mx-auto flex max-w-lg items-stretch justify-between px-1 pt-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active =
              tab.href === "/driver"
                ? pathname === "/driver"
                : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-[14px] px-1 py-2 text-[10px] font-medium transition",
                  active ? "text-ink" : "text-text-muted",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full transition",
                    active ? "bg-mustard shadow-[0_4px_12px_rgba(255,199,44,0.35)]" : "bg-transparent",
                  )}
                >
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                </span>
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
