"use client";

import type { FormEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, inputClasses } from "@/components/ui/FormField";
import type { PeriodErrors } from "@/lib/admin-statistics";
import type { StatisticsPeriod } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatDateTimeWib } from "@/utils/format";
import ExportMenu from "./ExportMenu";
import type { ExportState } from "./types";

const HEADING_ID = "periode-ekspor-judul";

/**
 * Kartu "Periode & ekspor laporan". Tanggal di form adalah DRAF; data baru dimuat
 * saat "Terapkan periode" (atau Enter). Ekspor selalu mengikuti periode aktif.
 */
export default function PeriodExportCard({
  draft,
  errors,
  availableRange,
  dirty,
  pending,
  updatedAt,
  activeLabel,
  exportState,
  onChange,
  onApply,
  onExportCsv,
  onExportPdf,
}: {
  draft: StatisticsPeriod;
  errors: PeriodErrors;
  availableRange: StatisticsPeriod;
  /** Draf berbeda dari periode aktif */
  dirty: boolean;
  pending: boolean;
  updatedAt: string;
  /** "20–26 Okt 2026" */
  activeLabel: string;
  exportState: ExportState;
  onChange: (field: keyof StatisticsPeriod, value: string) => void;
  onApply: () => void;
  onExportCsv: () => void;
  onExportPdf: () => void;
}) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onApply();
  };
  const exportMessage = exportState.kind === "done" || exportState.kind === "failed" ? exportState.text : "";

  return (
    <Card aria-labelledby={HEADING_ID} className="p-4 sm:p-6 print:hidden">
      <h2 id={HEADING_ID} className="text-lg font-semibold tracking-tight text-ink">
        Periode &amp; ekspor laporan
      </h2>

      <form noValidate onSubmit={submit} className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto] lg:items-start">
        <FormField id="statistik-mulai" label="Tanggal mulai" required error={errors.from} className="col-span-2 sm:col-span-1">
          {(field) => (
            <input
              {...field}
              type="date"
              value={draft.from}
              min={availableRange.from}
              max={draft.to && draft.to <= availableRange.to ? draft.to : availableRange.to}
              onChange={(e) => onChange("from", e.target.value)}
              className={inputClasses({ invalid: Boolean(errors.from), className: "h-11 lg:h-10" })}
            />
          )}
        </FormField>
        <FormField id="statistik-selesai" label="Tanggal selesai" required error={errors.to} className="col-span-2 sm:col-span-1">
          {(field) => (
            <input
              {...field}
              type="date"
              value={draft.to}
              min={draft.from && draft.from >= availableRange.from ? draft.from : availableRange.from}
              max={availableRange.to}
              onChange={(e) => onChange("to", e.target.value)}
              className={inputClasses({ invalid: Boolean(errors.to), className: "h-11 lg:h-10" })}
            />
          )}
        </FormField>

        {/* Sejajar dengan input pada desktop (label 1.25rem + jarak 0.375rem) */}
        <Button type="submit" disabled={pending} className="h-11 w-full whitespace-nowrap px-3 sm:px-4 lg:mt-[1.625rem] lg:h-10 lg:w-auto">
          <AdminIcon name={pending ? "refresh" : "calendar"} className={cn("hidden h-4 w-4 min-[400px]:block", pending && "block animate-spin")} />
          {pending ? "Menerapkan…" : "Terapkan periode"}
        </Button>
        <div className="lg:mt-[1.625rem]">
          <ExportMenu
            state={exportState}
            activeLabel={activeLabel}
            disabled={pending}
            onCsv={onExportCsv}
            onPdf={onExportPdf}
          />
        </div>
      </form>

      {dirty && (
        <p className="mt-3 flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2 text-xs text-ink ring-1 ring-inset ring-warning/25">
          <AdminIcon name="info" className="mt-px h-4 w-4 shrink-0 text-warning" />
          <span>
            Periode belum diterapkan. Tekan <strong className="font-semibold">Terapkan periode</strong> untuk memperbarui
            data; ekspor tetap memakai periode aktif ({activeLabel}).
          </span>
        </p>
      )}

      <div className="mt-4 flex flex-col gap-1 border-t border-slate-100 pt-3 text-xs text-muted sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p>
          Format tersedia: CSV / PDF · Ekspor mengikuti periode dan cakupan aktif. Diperbarui{" "}
          <time dateTime={updatedAt}>{formatDateTimeWib(updatedAt)}</time>.
        </p>
        <p
          aria-live="polite"
          className={cn(
            "font-medium empty:hidden",
            exportState.kind === "failed" ? "text-danger" : "text-success"
          )}
        >
          {exportMessage}
        </p>
      </div>
    </Card>
  );
}
