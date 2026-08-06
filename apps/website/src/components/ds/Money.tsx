import { cn, formatCurrency } from "@/lib/utils";

/** DS2 — calm tabular money. Never decorate with bounce. */
export function Money({
  cents,
  className,
  size = "md",
}: {
  cents: number;
  className?: string;
  size?: "sm" | "md" | "lg" | "hero";
}) {
  const sizes = {
    sm: "text-base font-semibold",
    md: "text-xl font-semibold",
    lg: "text-2xl font-bold",
    hero: "text-4xl font-bold tracking-tight sm:text-5xl",
  };
  return (
    <span className={cn("font-display tabular text-ink", sizes[size], className)}>
      {formatCurrency(cents)}
    </span>
  );
}
