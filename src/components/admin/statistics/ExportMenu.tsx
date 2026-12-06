"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import { buttonClasses } from "@/components/ui/Button";
import { Dropdown, dropdownItemClass } from "@/components/ui/Dropdown";
import { cn } from "@/utils/cn";
import type { ExportState } from "./types";

/**
 * Menu "Ekspor" (WAI-ARIA menu dari Dropdown bersama): CSV diunduh langsung,
 * PDF lewat dialog cetak browser ("Simpan sebagai PDF"). Selalu memakai periode AKTIF.
 */
export default function ExportMenu({
  state,
  activeLabel,
  disabled,
  onCsv,
  onPdf,
}: {
  state: ExportState;
  /** "20–26 Okt 2026" */
  activeLabel: string;
  disabled?: boolean;
  onCsv: () => void;
  onPdf: () => void;
}) {
  const working = state.kind === "working";

  return (
    <Dropdown
      label={`Ekspor laporan ${activeLabel}`}
      triggerClassName={cn(
        buttonClasses({ variant: "outline", className: "h-11 w-full lg:h-10" }),
        "aria-expanded:border-primary aria-expanded:text-primary",
        (disabled || working) && "pointer-events-none opacity-60"
      )}
      panelClassName="w-72 max-w-[calc(100vw-2rem)]"
      trigger={
        <>
          <AdminIcon name={working ? "refresh" : "download"} className={cn("h-4 w-4", working && "animate-spin")} />
          {working ? `Menyiapkan ${state.format.toUpperCase()}…` : "Ekspor"}
          <AdminIcon name="chevronDown" className="h-4 w-4 text-muted" />
        </>
      }
    >
      <p className="px-3 pb-1 pt-2 text-xs text-muted">
        Periode aktif: <span className="font-medium text-ink">{activeLabel}</span>
      </p>
      <button type="button" role="menuitem" onClick={onCsv} className={dropdownItemClass}>
        <AdminIcon name="file" className="h-5 w-5 shrink-0 text-primary" />
        <span className="min-w-0">
          <span className="block font-medium">CSV</span>
          <span className="block text-xs text-muted">Data lengkap, bisa dibuka di Excel</span>
        </span>
      </button>
      <button type="button" role="menuitem" onClick={onPdf} className={dropdownItemClass}>
        <AdminIcon name="printer" className="h-5 w-5 shrink-0 text-primary" />
        <span className="min-w-0">
          <span className="block font-medium">PDF</span>
          <span className="block text-xs text-muted">Cetak atau simpan sebagai PDF</span>
        </span>
      </button>
    </Dropdown>
  );
}
