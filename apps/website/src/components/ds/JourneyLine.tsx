import { cn } from "@/lib/utils";

/** DS3 — FROM → TO journey rail for trip cards. */
export function JourneyLine({
  from,
  to,
  className,
}: {
  from: string;
  to: string;
  className?: string;
}) {
  return (
    <div className={cn("rounded-[18px] bg-silver/80 px-3.5 py-3", className)}>
      <div className="flex gap-3">
        <div className="flex w-4 flex-col items-center pt-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-map-blue ring-2 ring-paper" />
          <span className="my-1 w-px flex-1 bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink ring-2 ring-paper" />
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-text-muted">From</p>
            <p className="mt-0.5 truncate text-sm font-medium text-ink">{from}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-text-muted">To</p>
            <p className="mt-0.5 truncate text-sm font-medium text-ink">{to}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
