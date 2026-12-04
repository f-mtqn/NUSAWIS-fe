import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Blok placeholder berkedip untuk loading state. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-slate-200/70", className)} />;
}

/** Tampilan saat data kosong. */
export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-200 bg-surface px-4 py-8 text-center",
        className
      )}
    >
      {icon && <div className="text-slate-400">{icon}</div>}
      <p className="text-sm font-medium text-ink">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** Tampilan saat data gagal dimuat. */
export function ErrorState({
  title = "Data gagal dimuat",
  description,
  icon,
  action,
  className,
}: {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-xl border border-danger/20 bg-danger-soft px-4 py-10 text-center",
        className
      )}
    >
      {icon && <div className="text-danger">{icon}</div>}
      <p className="font-semibold text-danger">{title}</p>
      {description && <p className="max-w-md text-sm text-ink/80">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
