import Link from "next/link";
import type { ReactNode } from "react";
import { buildExploreHref, withoutFilters } from "@/lib/public-explore";
import { formatNumber } from "@/utils/format";
import type { ExploreFilterOptions, ExploreFilters } from "@/types/public";
import { buildFilterChips, summarizeFilters } from "./filter-summary";

/**
 * Jumlah hasil + bar ringkasan filter + chip hapus cepat.
 * `actions` (mis. tombol filter mobile) ditaruh di samping judul.
 */
export default function ResultsHeader({
  totalItems,
  filters,
  options,
  simulate,
  actions,
}: {
  totalItems: number;
  filters: ExploreFilters;
  options: ExploreFilterOptions;
  simulate?: string;
  actions?: ReactNode;
}) {
  const chips = buildFilterChips(filters, options, simulate);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="results-title" className="text-xl font-semibold tracking-tight text-ink sm:text-2xl" aria-live="polite">
          {formatNumber(totalItems)} hasil ditemukan
          {filters.search && (
            <span className="font-normal text-muted">
              {" "}
              untuk “<span className="text-ink">{filters.search}</span>”
            </span>
          )}
        </h2>
        {actions}
      </div>

      <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-sm text-muted ring-1 ring-inset ring-slate-200/70">
        <span className="sr-only">Filter aktif: </span>
        {summarizeFilters(filters, options)}
      </p>

      {chips.length > 0 && (
        <ul
          aria-label="Hapus filter"
          className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {chips.map((chip) => (
            <li key={chip.key} className="shrink-0">
              <Link
                href={chip.removeHref}
                aria-label={`Hapus filter ${chip.label}`}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-slate-200 bg-white pl-3.5 pr-2.5 text-sm text-ink transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary-strong lg:h-8"
              >
                {chip.label}
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 text-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </Link>
            </li>
          ))}
          {chips.length > 1 && (
            <li className="shrink-0">
              <Link
                href={buildExploreHref(withoutFilters(filters), { simulate })}
                className="inline-flex h-11 items-center rounded-full px-3 text-sm font-semibold text-primary underline-offset-4 hover:underline lg:h-8"
              >
                Hapus semua
              </Link>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
