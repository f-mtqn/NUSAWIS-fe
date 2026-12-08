import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  primary: "bg-primary-soft text-primary-strong ring-primary-muted",
  success: "bg-success-soft text-success ring-success/20",
  warning: "bg-warning-soft text-warning ring-warning/20",
  danger: "bg-danger-soft text-danger ring-danger/20",
};

const DOTS: Record<BadgeTone, string> = {
  neutral: "bg-slate-400",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

/** Badge status generik. Pemetaan status → tone dilakukan oleh pemanggil. */
export function StatusBadge({
  label,
  tone = "neutral",
  icon,
  className,
}: {
  label: string;
  tone?: BadgeTone;
  /** Pengganti titik bawaan (mis. simbol keramaian). Harus dekoratif (aria-hidden). */
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide ring-1 ring-inset",
        TONES[tone],
        className
      )}
    >
      {icon ?? <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", DOTS[tone])} />}
      {label}
    </span>
  );
}

export const BADGE_DOT_CLASS = DOTS;
