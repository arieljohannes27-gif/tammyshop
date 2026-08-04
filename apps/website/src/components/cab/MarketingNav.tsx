"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui";
import { BrandLogo } from "@/components/cab/BrandLogo";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/drivers", label: "Drive" },
  { href: "/safety", label: "Safety" },
];

export function MarketingNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-paper/75 backdrop-blur-2xl">
      <div className="mc-container flex h-[4.25rem] items-center justify-between gap-4 px-5">
        <BrandLogo />

        <nav className="hidden items-center gap-9 md:flex">
          {links.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition",
                  active ? "text-ink" : "text-text-secondary hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Log in
            </Button>
          </Link>
          <Link href="/register?role=DRIVER">
            <Button variant="secondary" size="sm">
              Become a Driver
            </Button>
          </Link>
          <Link href="/register?role=CUSTOMER">
            <Button size="sm">Book a Ride</Button>
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-12 w-12 items-center justify-center rounded-[18px] text-ink md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-border bg-paper px-5 py-5 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-[18px] px-4 py-3.5 text-base font-medium text-ink hover:bg-silver"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2">
              <Link href="/login" onClick={() => setOpen(false)}>
                <Button variant="ghost" className="w-full" size="lg">
                  Log in
                </Button>
              </Link>
              <Link href="/register?role=DRIVER" onClick={() => setOpen(false)}>
                <Button variant="secondary" className="w-full" size="lg">
                  Become a Driver
                </Button>
              </Link>
              <Link href="/register?role=CUSTOMER" onClick={() => setOpen(false)}>
                <Button className="w-full" size="lg">
                  Book a Ride
                </Button>
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
