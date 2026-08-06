import { Money } from "./Money";

/** DS3 Phase 1 — fare · distance · time before commit. */
export function QuoteStrip({
  fareCents,
  distanceMeters,
  durationSeconds,
  loading,
}: {
  fareCents?: number | null;
  distanceMeters?: number | null;
  durationSeconds?: number | null;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="rounded-[18px] bg-silver px-4 py-4">
        <p className="text-sm text-text-muted">Getting fare…</p>
      </div>
    );
  }
  if (fareCents == null || distanceMeters == null || durationSeconds == null) return null;

  const km = (distanceMeters / 1000).toFixed(1);
  const mins = Math.max(1, Math.round(durationSeconds / 60));

  return (
    <div className="grid grid-cols-3 gap-2 rounded-[18px] bg-silver p-3 sm:p-4">
      <div className="min-w-0 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-text-muted">Fare</p>
        <Money cents={fareCents} size="md" className="mt-1 block text-lg sm:text-xl" />
      </div>
      <div className="min-w-0 border-x border-border/70 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-text-muted">Distance</p>
        <p className="mt-1 font-display text-lg font-bold tabular text-ink sm:text-xl">{km} km</p>
      </div>
      <div className="min-w-0 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-text-muted">Time</p>
        <p className="mt-1 font-display text-lg font-bold tabular text-ink sm:text-xl">~{mins} min</p>
      </div>
    </div>
  );
}
