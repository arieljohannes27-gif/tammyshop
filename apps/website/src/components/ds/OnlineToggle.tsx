"use client";

import { cn } from "@/lib/utils";

/**
 * DS2 — one-thumb online control.
 * Large, obvious, no decorative bounce.
 */
export function OnlineToggle({
  online,
  disabled,
  onToggle,
  className,
  size = "md",
  demandHint,
}: {
  online: boolean;
  disabled?: boolean;
  onToggle: () => void;
  className?: string;
  /** DS3 Phase 2 — hero control on Drive */
  size?: "md" | "hero";
  demandHint?: string | null;
}) {
  const hero = size === "hero";
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onToggle}
      aria-pressed={online}
      className={cn(
        "flex w-full items-center justify-between gap-4 text-left transition duration-200 active:scale-[0.985] disabled:opacity-50",
        hero ? "rounded-[26px] px-6 py-7" : "rounded-[22px] px-5 py-5",
        online
          ? "bg-mustard text-ink shadow-[0_10px_28px_rgba(255,199,44,0.4)]"
          : "bg-ink text-paper shadow-[0_10px_28px_rgba(17,17,17,0.2)]",
        className,
      )}
    >
      <div>
        <p
          className={cn(
            "font-display font-bold tracking-tight",
            hero ? "text-2xl sm:text-[1.75rem]" : "text-lg font-semibold",
          )}
        >
          {online ? "You’re online" : "Go online"}
        </p>
        <p className={cn("mt-1 text-sm", online ? "text-ink/70" : "text-paper/70")}>
          {online
            ? demandHint || "Tap to go offline"
            : demandHint || "Tap to receive ride requests"}
        </p>
      </div>
      <span
        className={cn(
          "relative shrink-0 rounded-full transition",
          hero ? "h-11 w-[4.5rem]" : "h-9 w-16",
          online ? "bg-ink/15" : "bg-paper/20",
        )}
      >
        <span
          className={cn(
            "absolute rounded-full bg-paper shadow transition duration-200",
            hero ? "top-1.5 h-8 w-8" : "top-1 h-7 w-7",
            online ? (hero ? "left-9" : "left-8") : "left-1",
          )}
        />
      </span>
    </button>
  );
}
