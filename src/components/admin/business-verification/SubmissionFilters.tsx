"use client";

import { useId, useState, type FormEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import type {
  BusinessDestinationOption,
  BusinessStatusFilter,
  BusinessSubmissionListResult,
  ReferenceOption,
} from "@/types/admin";
import { formatNumber } from "@/utils/format";
import { BusinessStatusLegend } from "./shared";
import SubmissionStatusTabs from "./SubmissionStatusTabs";

/**
 * Kartu "Penyaringan pengajuan".
 * - Pencarian diterapkan lewat Enter / tombol Cari (tidak memicu muat ulang tiap ketikan).
 * - Dropdown destinasi dan penghitung status langsung diterapkan.
 * - Chip pemilik muncul bila dibuka dari Kelola Akun & Peran (?pemilik=).
 */
export default function SubmissionFilters({
  destinations,
  applied,
  owner,
  statusCounts,
  activeStatus,
  hasActiveFilters,
  pending,
  onSearch,
  onDestinationChange,
  onClearOwner,
  onStatusChange,
  onReset,
}: {
  destinations: BusinessDestinationOption[];
  applied: { search: string; destinationId: string };
  /** Pemilik yang sedang disaring */
  owner?: ReferenceOption;
  statusCounts: BusinessSubmissionListResult["statusCounts"];
  activeStatus: BusinessStatusFilter;
  hasActiveFilters: boolean;
  pending?: boolean;
  onSearch: (search: string) => void;
  onDestinationChange: (destinationId: string) => void;
  onClearOwner: () => void;
  onStatusChange: (status: BusinessStatusFilter) => void;
  onReset: () => void;
}) {
  const searchId = useId();
  const dirtyId = useId();
  const [draft, setDraft] = useState(applied.search);

  // Sinkronkan draf bila pencarian berubah dari luar (atur ulang, tombol kembali)
  const [syncedSearch, setSyncedSearch] = useState(applied.search);
  if (syncedSearch !== applied.search) {
    setSyncedSearch(applied.search);
    setDraft(applied.search);
  }

  const dirty = draft.trim() !== applied.search;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (dirty) onSearch(draft.trim());
  };

  const clearSearch = () => {
    setDraft("");
    if (applied.search) onSearch("");
    document.getElementById(searchId)?.focus();
  };

  // Destinasi pada URL yang tidak lagi punya pengajuan tetap ditampilkan agar pilihan tidak "hilang"
  const options = destinations.map((d) => ({ value: d.id, label: `${d.name} (${formatNumber(d.submissionCount)})` }));
  if (applied.destinationId && !destinations.some((d) => d.id === applied.destinationId)) {
    options.unshift({ value: applied.destinationId, label: "Destinasi tidak ditemukan" });
  }

  return (
    <SectionCard id="penyaringan-pengajuan" title="Penyaringan pengajuan" bodyClassName="pt-2 space-y-4">
      <form role="search" aria-label="Cari dan saring pengajuan usaha" onSubmit={submit} className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor={searchId} className="mb-1.5 block text-sm font-medium text-ink">
            Cari pengajuan
          </label>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <AdminIcon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id={searchId}
                type="search"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                maxLength={100}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Nama usaha atau pemilik"
                aria-describedby={dirty ? dirtyId : undefined}
                className="h-11 w-full rounded-lg border border-line bg-white pl-9 pr-11 text-sm text-ink transition-colors placeholder:text-muted/80 hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden"
              />
              {draft && (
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
            <Button type="submit" variant={dirty ? "primary" : "outline"} disabled={!dirty || pending} className="shrink-0">
              Cari
            </Button>
          </div>
          {dirty && (
            <p id={dirtyId} className="mt-1.5 flex items-center gap-1.5 text-xs text-warning">
              <AdminIcon name="info" className="h-4 w-4 shrink-0" />
              Tekan Enter atau Cari untuk menerapkan.
            </p>
          )}
        </div>

        <Select
          label="Destinasi terkait"
          placeholder="Semua destinasi Kabupaten ABC"
          value={applied.destinationId}
          disabled={pending}
          onChange={(e) => onDestinationChange(e.target.value)}
          options={options}
        />
      </form>

      {(owner || hasActiveFilters) && (
        <div className="flex flex-wrap items-center gap-2">
          {owner && (
            <span className="inline-flex min-h-11 items-center gap-1 rounded-full lg:min-h-9 bg-primary-soft py-1 pl-3 pr-1 text-sm text-primary-strong ring-1 ring-inset ring-primary-muted">
              Pemilik: <strong className="font-semibold">{owner.name}</strong>
              <button
                type="button"
                onClick={onClearOwner}
                disabled={pending}
                aria-label={`Hapus filter pemilik ${owner.name}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-primary-muted/60 lg:h-8 lg:w-8 disabled:opacity-50"
              >
                <AdminIcon name="close" className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          {hasActiveFilters && (
            <Button type="button" variant="ghost" size="sm" onClick={onReset} disabled={pending} className="h-11 text-primary lg:h-9">
              <AdminIcon name="refresh" className="h-4 w-4" />
              Atur ulang filter
            </Button>
          )}
        </div>
      )}

      <SubmissionStatusTabs counts={statusCounts} active={activeStatus} onChange={onStatusChange} disabled={pending} />
      <BusinessStatusLegend />
    </SectionCard>
  );
}
