import { eachDayOfInterval, format, startOfDay, subDays } from "date-fns";

export type DayBucket = {
  date: string;
  label: string;
  gmvCents: number;
  commissionCents: number;
  driverEarningsCents: number;
  tripCount: number;
  cashCents: number;
  cardCents: number;
};

export function buildEmptyDaySeries(days: number, now = new Date()): DayBucket[] {
  const end = startOfDay(now);
  const start = subDays(end, Math.max(1, days) - 1);
  return eachDayOfInterval({ start, end }).map((d) => ({
    date: format(d, "yyyy-MM-dd"),
    label: format(d, "d MMM"),
    gmvCents: 0,
    commissionCents: 0,
    driverEarningsCents: 0,
    tripCount: 0,
    cashCents: 0,
    cardCents: 0,
  }));
}

export function dayKey(d: Date | string | null | undefined, fallback?: Date): string | null {
  const value = d ? new Date(d) : fallback;
  if (!value || Number.isNaN(value.getTime())) return null;
  return format(startOfDay(value), "yyyy-MM-dd");
}

export function parseSeriesDays(raw: string | null, fallback = 14): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(60, Math.max(7, Math.round(n)));
}
