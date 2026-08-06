"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrandLogo } from "@/components/cab/BrandLogo";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

/** DS3 — desktop chrome for Dispatch + Admin. */
export function DeskChrome({
  homeHref,
  roleLabel,
  title,
  nav,
  wide = false,
  children,
}: {
  homeHref: string;
  roleLabel: string;
  title: string;
  nav: { href: string; label: string }[];
  /** Mission-control boards need more width than default admin pages. */
  wide?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const shell = wide ? "mx-auto max-w-[1600px]" : "mx-auto max-w-6xl";

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-dvh bg-silver text-ink">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-paper/90 backdrop-blur-xl">
        <div className={cn(shell, "flex items-center justify-between gap-3 px-4 py-3 sm:px-6")}>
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
          className={cn(shell, "flex gap-1 overflow-x-auto px-4 pb-3 sm:px-6")}
          aria-label={`${roleLabel} navigation`}
        >
          {nav.map((item) => {
            const pathOnly = item.href.split("#")[0] || item.href;
            const isHash = item.href.includes("#");
            const active = isHash
              ? false
              : item.href === homeHref
                ? pathname === item.href
                : pathname === pathOnly || pathname.startsWith(`${pathOnly}/`);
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
      <main className={cn(shell, "px-4 py-6 sm:px-6 sm:py-8")}>{children}</main>
    </div>
  );
}
