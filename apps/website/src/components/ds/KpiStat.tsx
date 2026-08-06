import { cn } from "@/lib/utils";

/** DS3 — calm KPI cell for driver / dispatch / admin strips. */
export function KpiStat({
  label,
  value,
  hint,
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0 rounded-[18px] bg-silver px-3.5 py-3", className)}>
      <p className="truncate text-[11px] font-medium text-text-muted">{label}</p>
      <p className="mt-1 truncate font-display text-lg font-bold tabular tracking-tight text-ink sm:text-xl">
        {value}
      </p>
      {hint ? <p className="mt-0.5 truncate text-[11px] text-text-secondary">{hint}</p> : null}
    </div>
  );
}

export function KpiStrip({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4", className)}>
      {children}
    </div>
  );
}
