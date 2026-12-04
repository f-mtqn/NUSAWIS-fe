"use client";

import { DESTINATION_STATUS_META, DESTINATION_STATUS_ORDER } from "@/components/admin/status";
import { BADGE_DOT_CLASS } from "@/components/ui/StatusBadge";
import type { DestinationListResult, DestinationStatusFilter } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";

type Counts = DestinationListResult["statusCounts"];

/**
 * Chip filter status beserta jumlahnya (Semua · 120, DRAFT · 18, …).
 * Langsung diterapkan saat diklik. Pada layar sempit chip bisa digeser horizontal.
 */
export default function StatusFilterTabs({
  counts,
  active,
  onChange,
  disabled,
}: {
  counts: Counts;
  active: DestinationStatusFilter;
  onChange: (status: DestinationStatusFilter) => void;
  disabled?: boolean;
}) {
  const chips: { id: DestinationStatusFilter; label: string; count: number; dot?: string }[] = [
    { id: "ALL", label: "Semua", count: counts.ALL },
    // Hanya muncul bila dibuka dari tautan "belum terbit" (Ringkasan)
    ...(active === "UNPUBLISHED"
      ? [{ id: "UNPUBLISHED" as const, label: "Belum terbit", count: counts.DRAFT + counts.VERIFIED }]
      : []),
    ...DESTINATION_STATUS_ORDER.map((s) => ({
      id: s,
      label: DESTINATION_STATUS_META[s].label,
      count: counts[s],
      dot: BADGE_DOT_CLASS[DESTINATION_STATUS_META[s].tone],
    })),
  ];

  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div role="group" aria-label="Saring berdasarkan status" className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {chips.map((chip) => {
          const selected = chip.id === active;
          return (
            <button
              key={chip.id}
              type="button"
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => !selected && onChange(chip.id)}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors disabled:cursor-wait",
                selected
                  ? "border-primary bg-primary-soft text-primary-strong"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              )}
            >
              {chip.dot && <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", chip.dot)} />}
              {chip.label}
              <span
                className={cn(
                  "min-w-6 rounded-full px-1.5 py-0.5 text-center text-xs font-semibold tabular-nums",
                  selected ? "bg-primary text-white" : "bg-slate-100 text-slate-600"
                )}
              >
                {formatNumber(chip.count)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
