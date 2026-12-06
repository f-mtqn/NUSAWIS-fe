"use client";

import { BUSINESS_STATUS_META } from "@/components/admin/status";
import { BADGE_DOT_CLASS } from "@/components/ui/StatusBadge";
import { BUSINESS_STATUS_ORDER } from "@/lib/admin-business-verification";
import type { BusinessStatusFilter, BusinessSubmissionListResult } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";

/**
 * Penghitung status bergaya tab bergaris bawah (desain): "Semua · 44", "PENDING · 12", …
 * Langsung diterapkan saat diklik. Pada layar sempit dapat digeser horizontal.
 */
export default function SubmissionStatusTabs({
  counts,
  active,
  onChange,
  disabled,
}: {
  counts: BusinessSubmissionListResult["statusCounts"];
  active: BusinessStatusFilter;
  onChange: (status: BusinessStatusFilter) => void;
  disabled?: boolean;
}) {
  const tabs: { id: BusinessStatusFilter; label: string; dot?: string }[] = [
    { id: "ALL", label: "Semua" },
    ...BUSINESS_STATUS_ORDER.map((s) => ({
      id: s,
      label: BUSINESS_STATUS_META[s].label,
      dot: BADGE_DOT_CLASS[BUSINESS_STATUS_META[s].tone],
    })),
  ];

  return (
    <div className="-mx-4 overflow-x-auto border-b border-slate-200 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div role="group" aria-label="Saring berdasarkan status" className="flex w-max gap-1 sm:gap-2">
        {tabs.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => !selected && onChange(tab.id)}
              className={cn(
                "relative -mb-px inline-flex h-11 shrink-0 items-center gap-2 rounded-t-lg border-b-2 px-3 text-sm font-medium transition-colors",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary disabled:cursor-wait",
                selected
                  ? "border-primary text-primary-strong"
                  : "border-transparent text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-ink"
              )}
            >
              {tab.dot && <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", tab.dot)} />}
              {tab.label}
              <span
                className={cn(
                  "min-w-6 rounded-full px-1.5 py-0.5 text-center text-xs font-semibold tabular-nums",
                  selected ? "bg-primary text-white" : "bg-slate-100 text-slate-600"
                )}
              >
                <span className="sr-only">: </span>
                {formatNumber(counts[tab.id])}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
