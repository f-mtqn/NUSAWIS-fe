"use client";

import type { ReactNode } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { pageWindow } from "@/utils/pagination";
import { cn } from "@/utils/cn";

const itemBase =
  "inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-3 text-sm font-medium transition-colors lg:h-10 lg:min-w-10";

/**
 * Paginasi untuk data yang dikelola di state klien (Riwayat pencatatan).
 * Kontrol tetap tampil walau hanya satu halaman agar perilakunya jelas.
 */
export default function TablePager({
  page,
  totalPages,
  onPageChange,
  label = "Paginasi",
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
}) {
  const canPrev = page > 1;
  const canNext = page < totalPages;

  const button = (target: number, children: ReactNode, options?: { current?: boolean; ariaLabel?: string }) => (
    <button
      type="button"
      onClick={() => onPageChange(target)}
      aria-label={options?.ariaLabel}
      aria-current={options?.current ? "page" : undefined}
      className={cn(
        itemBase,
        options?.current
          ? "bg-primary text-white shadow-sm hover:bg-primary-hover"
          : "text-ink hover:bg-slate-100"
      )}
    >
      {children}
    </button>
  );

  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => canPrev && onPageChange(page - 1)}
            aria-label="Halaman sebelumnya"
            className={cn(itemBase, canPrev ? "text-primary hover:bg-primary-soft" : "cursor-not-allowed text-slate-400")}
          >
            <span aria-hidden="true">‹</span>
            <span className="hidden sm:inline">Sebelumnya</span>
          </button>
        </li>

        <li className="px-2 text-sm text-muted sm:hidden">
          Hal. <span className="font-semibold text-ink">{page}</span> / {totalPages}
        </li>

        {pageWindow(page, totalPages).map((entry, index) =>
          entry === "gap" ? (
            <li key={`gap-${index}`} className="hidden sm:block">
              <span aria-hidden="true" className="inline-flex h-10 w-6 items-center justify-center text-muted">
                …
              </span>
            </li>
          ) : (
            <li key={entry} className="hidden sm:block">
              {button(entry, entry, { current: entry === page, ariaLabel: `Halaman ${entry}` })}
            </li>
          )
        )}

        <li>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => canNext && onPageChange(page + 1)}
            aria-label="Halaman berikutnya"
            className={cn(itemBase, canNext ? "text-primary hover:bg-primary-soft" : "cursor-not-allowed text-slate-400")}
          >
            <span className="hidden sm:inline">Berikutnya</span>
            <AdminIcon name="arrowRight" className="h-4 w-4 sm:hidden" />
            <span aria-hidden="true" className="hidden sm:inline">
              ›
            </span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
