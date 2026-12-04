"use client";

import { useId, useRef } from "react";
import { DESTINATION_STATUS_META, DESTINATION_STATUS_ORDER } from "@/components/admin/status";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Select } from "@/components/ui/Select";
import type { DestinationStatus } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";

/**
 * Pilih semua (halaman ini) + panel "Ubah status massal".
 * Pada mobile & tablet, saat ada pilihan, muncul bilah aksi menempel di bawah layar
 * agar aksi tetap terjangkau ketika daftar digulir.
 */
export default function BulkStatusBar({
  pageCount,
  selectedOnPage,
  selectedTotal,
  target,
  disabled,
  onToggleAllOnPage,
  onClearSelection,
  onTargetChange,
  onSubmit,
}: {
  pageCount: number;
  selectedOnPage: number;
  selectedTotal: number;
  target: DestinationStatus | "";
  disabled?: boolean;
  onToggleAllOnPage: (checked: boolean) => void;
  onClearSelection: () => void;
  onTargetChange: (status: DestinationStatus | "") => void;
  onSubmit: () => void;
}) {
  const selectId = useId();
  const hintId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const allOnPage = pageCount > 0 && selectedOnPage === pageCount;
  const canSubmit = selectedTotal > 0 && target !== "" && !disabled;
  const offPage = selectedTotal - selectedOnPage;

  const hint =
    selectedTotal === 0
      ? "Pilih destinasi dahulu. Konfirmasi diperlukan sebelum perubahan."
      : target === ""
        ? `${formatNumber(selectedTotal)} destinasi dipilih. Pilih status tujuan.`
        : `${formatNumber(selectedTotal)} destinasi akan diubah ke ${DESTINATION_STATUS_META[target].label} setelah konfirmasi.`;

  // Dari bilah bawah: bila status tujuan belum dipilih, arahkan ke dropdown
  const submitFromStickyBar = () => {
    if (target === "") {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      document.getElementById(selectId)?.focus({ preventScroll: true });
      return;
    }
    onSubmit();
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Checkbox
          checked={allOnPage}
          indeterminate={selectedOnPage > 0 && !allOnPage}
          disabled={pageCount === 0 || disabled}
          onChange={(e) => onToggleAllOnPage(e.target.checked)}
          wrapperClassName="-ml-1 pl-1 pr-1"
          label={<span className="text-sm text-slate-700">Pilih semua pada halaman ini</span>}
        />
        <span aria-live="polite" className="text-sm text-muted">
          · <strong className="font-semibold text-ink">{formatNumber(selectedTotal)}</strong> dipilih
          {offPage > 0 && ` (${formatNumber(offPage)} di halaman lain)`}
        </span>
        {selectedTotal > 0 && (
          <Button variant="ghost" size="sm" onClick={onClearSelection} className="text-primary hover:bg-primary-soft">
            Batalkan pilihan
          </Button>
        )}
      </div>

      <div
        ref={panelRef}
        className={cn(
          "mt-3 grid gap-3 rounded-xl border p-4 transition-colors sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end",
          selectedTotal > 0 ? "border-primary-muted bg-primary-soft/60" : "border-slate-200 bg-surface"
        )}
      >
        <div className="min-w-0">
          <Select
            id={selectId}
            label="Ubah status massal"
            placeholder="Pilih DRAFT / VERIFIED / PUBLISHED"
            value={target}
            disabled={disabled}
            aria-describedby={hintId}
            onChange={(e) => onTargetChange(e.target.value as DestinationStatus | "")}
            options={DESTINATION_STATUS_ORDER.map((s) => ({ value: s, label: DESTINATION_STATUS_META[s].label }))}
            wrapperClassName="sm:max-w-sm"
          />
          <p id={hintId} className="mt-2 text-sm text-slate-600">
            {hint}
          </p>
        </div>
        <Button
          onClick={onSubmit}
          disabled={!canSubmit}
          variant={canSubmit ? "primary" : "outline"}
          className="w-full sm:w-auto sm:self-start sm:mt-6.5"
        >
          Ubah status ({formatNumber(selectedTotal)})
        </Button>
      </div>

      {/* Bilah aksi menempel (mobile & tablet) */}
      {selectedTotal > 0 && (
        <div
          role="region"
          aria-label="Aksi destinasi terpilih"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-3">
            <p className="min-w-0 flex-1 text-sm">
              <strong className="font-semibold">{formatNumber(selectedTotal)}</strong> dipilih
              {target && (
                <span className="block truncate text-xs text-muted">
                  → {DESTINATION_STATUS_META[target].label}
                </span>
              )}
            </p>
            <Button variant="ghost" size="sm" onClick={onClearSelection} disabled={disabled}>
              Batal
            </Button>
            <Button size="sm" onClick={submitFromStickyBar} disabled={disabled}>
              {target ? "Ubah status" : "Pilih status"}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
