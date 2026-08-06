import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";

/** DS3 — teach the next step, don’t apologise. */
export function EmptyState({
  title,
  detail,
  actionLabel,
  onAction,
  href,
  className,
}: {
  title: string;
  detail?: string;
  actionLabel?: string;
  onAction?: () => void;
  href?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[22px] border border-border/60 bg-paper px-5 py-8 text-center shadow-[0_8px_30px_rgba(17,17,17,0.04)]",
        className,
      )}
    >
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      {detail ? <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">{detail}</p> : null}
      {actionLabel && (onAction || href) ? (
        <div className="mt-5">
          {href ? (
            <Link href={href}>
              <Button size="lg">{actionLabel}</Button>
            </Link>
          ) : (
            <Button size="lg" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
