"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import type { ExploreFilterOptions, ExploreFilters } from "@/types/public";
import { cn } from "@/utils/cn";
import FilterPanel from "./FilterPanel";

const TITLE_ID = "filter-drawer-title";

/**
 * Mobile & tablet (< lg): tombol "Filter pencarian" + jumlah filter aktif,
 * membuka panel filter di Dialog (bottom sheet di mobile, panel kanan di tablet).
 */
export default function MobileFilterButton({
  options,
  filters,
  activeCount,
  simulate,
  className,
}: {
  options: ExploreFilterOptions;
  filters: ExploreFilters;
  activeCount: number;
  simulate?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-ink shadow-sm transition-colors hover:border-primary hover:text-primary",
          activeCount > 0 && "border-primary/60",
          className
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4" />
        </svg>
        Filter pencarian
        {activeCount > 0 && (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-white">
            {activeCount}
            <span className="sr-only"> filter aktif</span>
          </span>
        )}
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} labelledBy={TITLE_ID} variant="drawer">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 px-5 py-3 sm:px-6">
            <h2 id={TITLE_ID} className="text-lg font-semibold text-ink">
              Filter pencarian
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup filter"
              className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-slate-100"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <FilterPanel
            options={options}
            filters={filters}
            simulate={simulate}
            inDrawer
            onApplied={() => setOpen(false)}
          />
        </div>
      </Dialog>
    </>
  );
}
