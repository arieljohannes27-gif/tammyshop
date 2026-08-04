import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-display text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-map-blue/40 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary:
          "bg-mustard text-ink shadow-[0_8px_20px_rgba(255,199,44,0.35)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(255,199,44,0.4)]",
        secondary:
          "bg-paper text-ink border border-ink/15 hover:bg-silver",
        /** Strong secondary — ink fill; never map-blue CTAs (B1) */
        accent: "bg-ink text-paper hover:bg-ink/90",
        ghost: "hover:bg-silver text-text-secondary",
        danger: "bg-danger text-white hover:bg-danger/90",
        outline: "border border-ink/20 text-ink hover:bg-silver",
      },
      size: {
        sm: "h-10 px-4 rounded-[14px]",
        md: "h-12 px-5 rounded-[16px]",
        lg: "h-14 px-7 text-base rounded-[18px]",
        icon: "h-11 w-11 rounded-[16px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "flex h-12 w-full rounded-[16px] border border-border bg-paper px-4 py-2 text-sm text-ink placeholder:text-text-muted outline-none transition focus:border-map-blue focus:ring-2 focus:ring-map-blue/20",
        className
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("text-sm font-medium text-text-secondary", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "flex min-h-[96px] w-full rounded-[16px] border border-border bg-paper px-4 py-3 text-sm outline-none transition focus:border-map-blue focus:ring-2 focus:ring-map-blue/20",
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "flex h-12 w-full rounded-[16px] border border-border bg-paper px-4 text-sm outline-none focus:border-map-blue focus:ring-2 focus:ring-map-blue/20",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Card({
  className,
  elevated,
  glass,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { elevated?: boolean; glass?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-[22px] bg-paper p-5 shadow-[0_8px_30px_rgba(17,17,17,0.06)]",
        elevated && "shadow-[0_18px_50px_rgba(17,17,17,0.1)]",
        glass && "bg-paper/80 backdrop-blur-xl",
        className
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  tone = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: "default" | "success" | "warning" | "danger" | "accent" | "primary";
}) {
  const tones = {
    default: "bg-silver text-text-secondary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    danger: "bg-danger/10 text-danger",
    /** Live / highlight — mustard, not map-blue */
    accent: "bg-mustard/25 text-ink",
    primary: "bg-mustard/30 text-ink",
  };
  return (
    <span
      className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)}
      {...props}
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-[16px] bg-silver", className)} />;
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">{title}</h1>
        {description ? <p className="mt-1 text-sm text-text-secondary">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center justify-center py-16 text-center">
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      {description ? <p className="mt-2 max-w-md text-sm text-text-secondary">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </Card>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: React.ReactNode;
  tone?: "primary" | "accent" | "success" | "warning" | "danger";
}) {
  const tones = {
    primary: "bg-mustard/25 text-ink",
    accent: "bg-mustard/25 text-ink",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    danger: "bg-danger/10 text-danger",
  };
  return (
    <Card elevated className="relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight tabular md:text-3xl">{value}</p>
          {hint ? <p className="mt-1 text-xs text-text-secondary">{hint}</p> : null}
        </div>
        {icon ? <div className={cn("rounded-[18px] p-3", tones[tone])}>{icon}</div> : null}
      </div>
    </Card>
  );
}
