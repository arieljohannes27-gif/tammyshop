import { cn } from "@/lib/utils";

/** DS3 — vehicle identity for trip / profile. */
export function VehicleCard({
  make,
  model,
  colour,
  plate,
  className,
}: {
  make?: string | null;
  model?: string | null;
  colour?: string | null;
  plate?: string | null;
  className?: string;
}) {
  const line = [colour, make, model].filter(Boolean).join(" ");
  if (!line && !plate) return null;

  return (
    <div className={cn("rounded-[18px] border border-border/70 bg-paper px-3.5 py-3", className)}>
      {line ? <p className="font-display text-sm font-semibold text-ink">{line}</p> : null}
      {plate ? (
        <p className="mt-1 font-mono text-xs font-medium tracking-wide text-text-secondary">{plate}</p>
      ) : null}
    </div>
  );
}
