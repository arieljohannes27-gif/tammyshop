"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * G3 — Interim brand lockup (mark + wordmark).
 * Wordmark: Satoshi (B5 display face).
 * Replace files in `public/brand/` with the official logo when ready.
 * See public/brand/README.md and docs/operating-system/G3-BRAND-ASSET-INTAKE.md
 */
export function BrandLogo({
  className,
  href = "/",
  invert = false,
  markOnly = false,
}: {
  className?: string;
  href?: string | null;
  invert?: boolean;
  /** App chrome / favicon-style — mark only */
  markOnly?: boolean;
}) {
  const markSrc = invert
    ? "/brand/mitchellscab-mark-on-dark.svg"
    : "/brand/mitchellscab-mark.svg";

  const mark = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={markSrc}
      alt=""
      aria-hidden
      className={cn("h-8 w-8 shrink-0 object-contain sm:h-9 sm:w-9", markOnly && className)}
    />
  );

  const wordmark = (
    <span
      className={cn(
        "font-display text-[1.05rem] font-extrabold tracking-[-0.07em] sm:text-[1.2rem]",
        invert ? "text-white" : "text-ink",
      )}
    >
      Mitchells<span className="text-mustard">CAB</span>
    </span>
  );

  const lockup = markOnly ? (
    mark
  ) : (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {mark}
      {wordmark}
    </span>
  );

  if (!href) return lockup;
  return (
    <Link href={href} className="inline-flex items-center" aria-label="MitchellsCAB home">
      {lockup}
    </Link>
  );
}
