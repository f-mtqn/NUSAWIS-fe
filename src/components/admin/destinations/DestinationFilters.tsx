"use client";

import { useId, useState, type FormEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import type { DestinationFilterOptions, DestinationListResult, DestinationStatusFilter } from "@/types/admin";
import StatusFilterTabs from "./StatusFilterTabs";

export interface DestinationFieldFilters {
  search: string;
  categoryId: string;
  districtId: string;
}

/**
 * Kartu "Pencarian & penyaringan".
 * Kolom teks & dropdown disimpan sebagai draf lalu diterapkan lewat "Terapkan filter"
 * (atau Enter), sedangkan chip status langsung diterapkan.
 * Parent memberi `key` dari filter yang aktif sehingga draf ter-reset setelah navigasi.
 */
export default function DestinationFilters({
  options,
  applied,
  statusCounts,
  activeStatus,
  hasActiveFilters,
  pending,
  onApply,
  onReset,
  onStatusChange,
}: {
  options: DestinationFilterOptions;
  applied: DestinationFieldFilters;
  statusCounts: DestinationListResult["statusCounts"];
  activeStatus: DestinationStatusFilter;
  /** Ada filter apa pun (termasuk status) yang sedang diterapkan */
  hasActiveFilters: boolean;
  pending?: boolean;
  onApply: (filters: DestinationFieldFilters) => void;
  onReset: () => void;
  onStatusChange: (status: DestinationStatusFilter) => void;
}) {
  const [draft, setDraft] = useState(applied);
  const searchId = useId();
  const dirtyId = useId();

  const dirty =
    draft.search.trim() !== applied.search ||
    draft.categoryId !== applied.categoryId ||
    draft.districtId !== applied.districtId;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (dirty) onApply({ ...draft, search: draft.search.trim() });
  };

  const clearSearch = () => {
    const next = { ...draft, search: "" };
    setDraft(next);
    // Hapus pencarian yang sudah diterapkan langsung, tanpa perlu klik Terapkan
    if (applied.search) onApply({ ...next, categoryId: applied.categoryId, districtId: applied.districtId });
    document.getElementById(searchId)?.focus();
  };

  return (
    <SectionCard id="penyaringan" title="Pencarian & penyaringan" bodyClassName="pt-2">
      <form role="search" aria-label="Cari dan saring destinasi" onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor={searchId} className="mb-1.5 block text-sm font-medium text-ink">
            Cari destinasi
          </label>
          <div className="relative">
            <AdminIcon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <input
              id={searchId}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              maxLength={100}
              value={draft.search}
              onChange={(e) => setDraft({ ...draft, search: e.target.value })}
              placeholder="Cari nama atau alamat destinasi"
              aria-describedby={dirty ? dirtyId : undefined}
              className="h-11 w-full rounded-lg border border-line bg-white pl-9 pr-11 text-sm text-ink transition-colors placeholder:text-muted/80 hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden"
            />
            {draft.search && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Hapus pencarian"
                className="absolute right-0.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-slate-100 hover:text-ink"
              >
                <AdminIcon name="close" className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Kategori"
            placeholder="Semua kategori"
            value={draft.categoryId}
            onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}
            options={options.categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Select
            label="Kecamatan"
            placeholder="Semua kecamatan"
            value={draft.districtId}
            onChange={(e) => setDraft({ ...draft, districtId: e.target.value })}
            options={options.districts.map((d) => ({ value: d.id, label: d.name }))}
          />
        </div>

        <div className="border-b border-slate-100 pb-4">
          <p className="mb-2 text-sm font-medium text-ink">Status</p>
          <StatusFilterTabs counts={statusCounts} active={activeStatus} onChange={onStatusChange} disabled={pending} />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button type="submit" disabled={!dirty || pending}>
              Terapkan filter
            </Button>
            <Button
              variant="outline"
              disabled={(!hasActiveFilters && !dirty) || pending}
              onClick={() => {
                setDraft({ search: "", categoryId: "", districtId: "" });
                onReset();
              }}
            >
              Atur ulang
            </Button>
          </div>
          {dirty && (
            <p id={dirtyId} className="flex items-center gap-1.5 text-xs text-warning">
              <AdminIcon name="info" className="h-4 w-4 shrink-0" />
              Perubahan filter belum diterapkan.
            </p>
          )}
        </div>
      </form>
    </SectionCard>
  );
}
