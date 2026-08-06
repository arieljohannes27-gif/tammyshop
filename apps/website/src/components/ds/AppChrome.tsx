"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { BrandLogo } from "@/components/cab/BrandLogo";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

export type AppTab = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Exact match only for home routes like /customer or /driver */
  exact?: boolean;
};

/** DS3 — mobile thumb chrome (Customer + Driver). */
export function AppChrome({
  homeHref,
  tabs,
  children,
  topAction,
  maxWidth = "max-w-lg",
}: {
  homeHref: string;
  tabs: AppTab[];
  children: React.ReactNode;
  topAction?: React.ReactNode;
  maxWidth?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-dvh bg-silver text-ink">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-paper/90 backdrop-blur-xl">
        <div className={cn("mx-auto flex items-center justify-between gap-3 px-4 py-3", maxWidth)}>
          <BrandLogo href={homeHref} className="h-7" />
          <div className="flex items-center gap-1">
            {topAction}
            <Button variant="ghost" size="sm" onClick={logout}>
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className={cn("mx-auto px-4 pb-28 pt-5", maxWidth)}>{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
        aria-label="App"
      >
        <div className={cn("mx-auto flex items-stretch justify-between px-1 pt-1", maxWidth)}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = tab.exact
              ? pathname === tab.href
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
