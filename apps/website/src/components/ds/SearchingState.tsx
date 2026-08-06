"use client";

import { motion } from "framer-motion";
import { pulseLive } from "./motion";

/** DS3 Phase 1 — branded “finding a driver” state. */
export function SearchingState({
  title = "Finding a nearby driver",
  detail = "Keep this screen open — drivers who go online will get your request.",
}: {
  title?: string;
  detail?: string;
}) {
  return (
    <div className="rounded-[22px] bg-silver px-4 py-5">
      <div className="flex items-center gap-3">
        <div className="relative flex h-11 w-11 items-center justify-center">
          <motion.span
            className="absolute inset-0 rounded-full bg-mustard/40"
            {...pulseLive}
          />
          <span className="relative h-3.5 w-3.5 rounded-full bg-mustard" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-sm font-semibold text-ink">{title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">{detail}</p>
        </div>
      </div>
    </div>
  );
}
