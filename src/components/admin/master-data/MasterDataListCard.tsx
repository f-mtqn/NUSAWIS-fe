"use client";

import { useId, type ReactNode } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/States";
import { normalizeText, paginate } from "@/lib/admin-master-data";
import { formatNumber } from "@/utils/format";
import MasterDataTable, { type MasterDataColumn } from "./MasterDataTable";
import type { ListControls } from "./types";

/**
 * Kartu daftar data dasar: judul, pencarian, tabel/kartu, info paginasi, dan catatan.
 * Pencarian & paginasi dilakukan di klien (daftar data dasar kecil); state-nya
 * dipegang induk agar tersinkron dengan URL.
 */
export default function MasterDataListCard<T extends { id: string; name: string }>({
  id,
  title,
  description,
  headerAction,
  noun,
  searchPlaceholder,
  items,
  columns,
  controls,
  emptyState,
  callout,
}: {
  id: string;
  title: string;
  description: ReactNode;
  headerAction?: ReactNode;
  /** Kata benda untuk label: "kategori", "kecamatan", "fasilitas" */
  noun: string;
  searchPlaceholder: string;
  items: T[];
  columns: MasterDataColumn<T>[];
  controls: ListControls;
  /** Saat belum ada data sama sekali */
  emptyState: { title: string; description?: string; action?: ReactNode };
  callout?: ReactNode;
}) {
  const searchId = useId();
  const statusId = useId();
  const headingId = `${id}-judul`;

  const term = normalizeText(controls.search);
  const filtered = term ? items.filter((item) => normalizeText(item.name).includes(term)) : items;
  const view = paginate(filtered, controls.page);

  const clearSearch = () => {
    controls.onSearchChange("");
    document.getElementById(searchId)?.focus();
  };

  return (
    <Card aria-labelledby={headingId} className="flex flex-col">
      <header className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="min-w-0 flex-1">
          <h2 id={headingId} tabIndex={-1} className="text-lg font-semibold tracking-tight text-ink focus:outline-none">
            {title}
          </h2>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
        {headerAction && <div className="w-full sm:w-auto [&>*]:w-full sm:[&>*]:w-auto">{headerAction}</div>}
      </header>

      <div className="space-y-4 px-4 py-4 sm:px-6">
        {items.length > 0 && (
          <div role="search" className="rounded-lg border border-slate-200 bg-white p-3 sm:p-4">
            <label htmlFor={searchId} className="mb-1.5 block text-sm font-medium text-ink">
              Cari {noun}
            </label>
            <div className="relative sm:max-w-md">
              <AdminIcon
                name="search"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              />
              <input
                id={searchId}
                type="search"
                value={controls.search}
                onChange={(e) => controls.onSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && controls.search) {
                    e.preventDefault();
                    clearSearch();
                  }
                }}
                placeholder={searchPlaceholder}
                aria-describedby={statusId}
                autoComplete="off"
                maxLength={60}
                className="block h-11 w-full rounded-lg border border-line bg-white pl-9 pr-11 text-sm text-ink placeholder:text-muted/70 hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden"
              />
              {controls.search && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Hapus pencarian"
                  className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:bg-slate-100 hover:text-ink"
                >
                  <AdminIcon name="close" className="h-4 w-4" />
                </button>
              )}
            </div>
            <p id={statusId} aria-live="polite" className="mt-1.5 min-h-4 text-xs text-muted">
              {term ? `${formatNumber(filtered.length)} ${noun} cocok dengan “${controls.search.trim()}”.` : ""}
            </p>
          </div>
        )}

        {items.length === 0 ? (
          <EmptyState
            icon={<AdminIcon name="inbox" className="h-8 w-8" />}
            title={emptyState.title}
            description={emptyState.description}
            action={emptyState.action}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<AdminIcon name="search" className="h-8 w-8" />}
            title={`Tidak ada ${noun} yang cocok dengan “${controls.search.trim()}”`}
            description="Periksa ejaan atau gunakan kata kunci lain."
            action={
              <Button type="button" variant="outline" size="sm" onClick={clearSearch}>
                Hapus pencarian
              </Button>
            }
          />
        ) : (
          <MasterDataTable caption={title} columns={columns} items={view.items} />
        )}

        {filtered.length > 0 && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted">
              Menampilkan {formatNumber(view.from)}–{formatNumber(view.to)} dari {formatNumber(view.totalItems)} data · Halaman{" "}
              {view.page} dari {view.totalPages}
            </p>
            <Pagination
              page={view.page}
              totalPages={view.totalPages}
              hrefForPage={controls.hrefForPage}
              onNavigate={(page) => controls.onPageChange(page)}
              label={`Halaman daftar ${noun}`}
              showWhenSingle
            />
          </div>
        )}

        {callout && (
          <div className="flex items-start gap-2.5 rounded-lg border border-primary-muted bg-primary-soft px-4 py-3 text-sm text-ink">
            <AdminIcon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div className="min-w-0">{callout}</div>
          </div>
        )}
      </div>
    </Card>
  );
}
