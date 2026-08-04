"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { BrandLogo } from "@/components/cab/BrandLogo";
import { cn } from "@/lib/utils";

/**
 * Shared in-app chrome (B4) — same foyer language as marketing:
 * BrandLogo · Satoshi titles · mustard active nav · silver canvas.
 */
export function CabShell({
  title,
  roleLabel,
  homeHref,
  nav,
  children,
}: {
  title: string;
  /** Short role line under brand (Rider / Driver / Admin / Ops). */
  roleLabel: string;
  homeHref: string;
  nav: { href: string; label: string }[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-dvh bg-silver text-ink">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-paper/85 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <BrandLogo href={homeHref} className="sm:h-8" />
            <p className="mt-1 truncate text-xs font-medium text-text-muted">
              {roleLabel}
              <span className="text-text-muted/50"> · </span>
              <span className="font-display font-semibold text-ink">{title}</span>
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={logout}>
            Log out
          </Button>
        </div>
        <nav
          className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-3 sm:px-5"
          aria-label={`${roleLabel} navigation`}
        >
          {nav.map((item) => {
            const active =
              item.href === homeHref
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-[16px] px-3.5 py-2.5 text-sm font-semibold transition",
                  active
                    ? "bg-mustard text-ink shadow-[0_4px_14px_rgba(255,199,44,0.35)]"
                    : "text-text-secondary hover:bg-paper hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-5 sm:py-8">{children}</main>
    </div>
  );
}
