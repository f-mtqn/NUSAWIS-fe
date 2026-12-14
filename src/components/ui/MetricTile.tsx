import type { ReactNode } from "react";
import AdminIcon, { type AdminIconName } from "@/components/admin/shell/AdminIcon";
import { cn } from "@/utils/cn";

/** Kartu metrik ringkas (Ringkasan & Statistik) dengan ikon lembut. */
export default function MetricTile({
  label,
  value,
  caption,
  icon,
  className,
}: {
  label: string;
  value: ReactNode;
  caption: ReactNode;
  icon: AdminIconName;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-md sm:p-5",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium leading-snug text-muted">{label}</p>
        <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
          <AdminIcon name={icon} className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink tabular-nums sm:text-3xl">{value}</p>
      <p className="mt-auto pt-2 text-xs leading-relaxed text-muted sm:text-sm">{caption}</p>
    </div>
  );
}
