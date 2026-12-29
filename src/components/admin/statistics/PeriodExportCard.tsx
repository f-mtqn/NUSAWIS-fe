"use client";

import Link from "next/link";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Card } from "@/components/ui/Card";
import { STATISTICS_PERIODS, periodLabel } from "@/lib/admin-statistics";
import { cn } from "@/utils/cn";
import { formatDateTimeWib } from "@/utils/format";
import ExportMenu from "./ExportMenu";
import type { ExportState } from "./types";

const HEADING_ID = "periode-ekspor-judul";

/**
 * Kartu "Periode & ekspor laporan". Periode selalu berakhir hari ini (batasan backend,
 * paling panjang 90 hari). Ekspor mengikuti periode aktif.
 */
export default function PeriodExportCard({
  days,
  pending,
  updatedAt,
  activeLabel,
  exportState,
  hrefForDays,
  onSelectDays,
  onExportCsv,
  onExportPdf,
}: {
  days: number;
  pending: boolean;
  updatedAt: string;
  /** "20–26 Okt 2026" */
  activeLabel: string;
  exportState: ExportState;
  hrefForDays: (days: number) => string;
  onSelectDays: (days: number) => void;
  onExportCsv: () => void;
  onExportPdf: () => void;
}) {
  const exportMessage = exportState.kind === "done" || exportState.kind === "failed" ? exportState.text : "";

  return (
    <Card aria-labelledby={HEADING_ID} className="p-4 sm:p-6 print:hidden">
      <h2 id={HEADING_ID} className="text-lg font-semibold tracking-tight text-ink">
        Periode &amp; ekspor laporan
      </h2>
      <p className="mt-1 flex items-center gap-2 text-sm text-muted">
        <AdminIcon name={pending ? "refresh" : "calendar"} className={cn("h-4 w-4 shrink-0 text-primary", pending && "animate-spin")} />
        {activeLabel}
      </p>

      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Pilih periode" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STATISTICS_PERIODS.map((option) => {
            const active = option === days;
            return (
              <Link
                key={option}
                href={hrefForDays(option)}
                scroll={false}
                aria-current={active ? "true" : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  onSelectDays(option);
                }}
                className={cn(
                  "inline-flex h-11 items-center justify-center whitespace-nowrap rounded-lg border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:h-10",
                  active ? "border-primary bg-primary-soft text-primary-strong" : "border-line bg-white text-ink hover:border-slate-400"
                )}
              >
                {periodLabel(option)}
              </Link>
            );
          })}
        </nav>
        <ExportMenu state={exportState} activeLabel={activeLabel} disabled={pending} onCsv={onExportCsv} onPdf={onExportPdf} />
      </div>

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
