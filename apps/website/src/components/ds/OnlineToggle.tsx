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
}: {
  online: boolean;
  disabled?: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onToggle}
      aria-pressed={online}
      className={cn(
        "flex w-full items-center justify-between gap-4 rounded-[22px] px-5 py-5 text-left transition duration-200 active:scale-[0.985] disabled:opacity-50",
        online
          ? "bg-mustard text-ink shadow-[0_8px_24px_rgba(255,199,44,0.35)]"
          : "bg-ink text-paper",
        className,
      )}
    >
      <div>
        <p className="font-display text-lg font-semibold tracking-tight">
          {online ? "You’re online" : "You’re offline"}
        </p>
        <p className={cn("mt-0.5 text-sm", online ? "text-ink/70" : "text-paper/70")}>
          {online ? "Tap to go offline" : "Tap to go online"}
        </p>
      </div>
      <span
        className={cn(
          "relative h-9 w-16 shrink-0 rounded-full transition",
          online ? "bg-ink/15" : "bg-paper/20",
        )}
      >
        <span
          className={cn(
            "absolute top-1 h-7 w-7 rounded-full bg-paper shadow transition duration-200",
            online ? "left-8" : "left-1",
          )}
        />
      </span>
    </button>
  );
}
