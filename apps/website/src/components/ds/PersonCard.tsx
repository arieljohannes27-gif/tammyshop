import { cn } from "@/lib/utils";
import { StatusChip } from "./StatusChip";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

/** DS3 — driver / rider identity strip. */
export function PersonCard({
  name,
  photoUrl,
  rating,
  badges,
  subtitle,
  verified,
  className,
}: {
  name: string;
  photoUrl?: string | null;
  rating?: number | null;
  badges?: { id: string; label: string }[];
  subtitle?: string | null;
  verified?: boolean;
  className?: string;
}) {
  const first = name.split(" ")[0] || name;
  const lastInitial = name.includes(" ") ? ` ${name.split(" ").slice(-1)[0]?.[0]}.` : "";

  return (
    <div className={cn("flex items-start gap-3", className)}>
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-ink">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt={name} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center font-display text-sm font-bold text-mustard">
            {initials(name)}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-display text-base font-semibold text-ink">
            {first}
            {lastInitial}
          </p>
          {rating != null ? (
            <span className="text-xs font-semibold text-ink">★ {Number(rating).toFixed(1)}</span>
          ) : null}
        </div>
        {subtitle ? <p className="mt-0.5 truncate text-sm text-text-secondary">{subtitle}</p> : null}
        {verified ? <p className="mt-0.5 text-xs font-medium text-map-blue">Verified</p> : null}
        {badges && badges.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {badges.map((b) => (
              <StatusChip key={b.id} tone="live">
                {b.label}
              </StatusChip>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
