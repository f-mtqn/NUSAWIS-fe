"use client";

import { useEffect, useId, useRef, useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { inputClasses } from "@/components/ui/FormField";
import { AUDIT_RANGE_PRESETS, resolveAuditRange } from "@/lib/admin-audit-log";
import type { AuditDateRange, AuditRangePreset } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatRangeLong } from "@/utils/format";

/** Teks rentang: "20 Oktober 2026 — 26 Oktober 2026" atau "Semua waktu" */
export function describeRange(range: AuditDateRange, today: string) {
  const { from, to } = resolveAuditRange(range, today);
  if (range.preset === "all") return "Semua waktu";
  if (!from || !to) return "Pilih tanggal mulai dan selesai";
  return from === to ? formatRangeLong(from, to).split(" — ")[0] : formatRangeLong(from, to);
}

/**
 * Pemilih "Rentang waktu": preset (Hari ini, 7/30 hari, Bulan ini, Semua waktu)
 * atau tanggal kustom. Mengubah DRAF filter; diterapkan lewat "Terapkan filter".
 * Panel non-modal: Esc / klik di luar menutup dan fokus kembali ke tombol.
 */
export default function DateRangeField({
  value,
  today,
  error,
  disabled,
  onChange,
}: {
  value: AuditDateRange;
  /** "Hari ini" sumber data ("YYYY-MM-DD") */
  today: string;
  error?: string;
  disabled?: boolean;
  onChange: (range: AuditDateRange) => void;
}) {
  const labelId = useId();
  const valueId = useId();
  const panelId = useId();
  const errorId = useId();
  const fromId = useId();
  const toId = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Fokus ke preset terpilih saat panel dibuka
  useEffect(() => {
    if (open) rootRef.current?.querySelector<HTMLInputElement>(`#${CSS.escape(panelId)} input[type="radio"]:checked`)?.focus();
  }, [open, panelId]);

  const choosePreset = (preset: AuditRangePreset) => {
    if (preset !== "custom") return onChange({ preset });
    // Kustom diawali rentang yang sedang tampil agar tinggal disesuaikan
    const current = resolveAuditRange(value, today);
    onChange({ preset, from: value.from ?? current.from ?? today, to: value.to ?? current.to ?? today });
  };

  const presetLabel = AUDIT_RANGE_PRESETS.find((p) => p.id === value.preset)?.label;

  return (
    <div
      ref={rootRef}
      className="relative min-w-0"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <span id={labelId} className="mb-1.5 block text-sm font-medium text-ink">
        Rentang waktu
      </span>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-labelledby={`${labelId} ${valueId}`}
        aria-describedby={error ? errorId : undefined}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex min-h-11 w-full items-center gap-2 rounded-lg border bg-white px-3 py-2 text-left text-sm text-ink transition-colors",
          "hover:border-slate-400 focus:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20",
          "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-muted",
          error ? "border-danger" : open ? "border-primary ring-2 ring-primary/20" : "border-line"
        )}
      >
        <AdminIcon name="calendar" className="h-4 w-4 shrink-0 text-muted" />
        <span id={valueId} className="min-w-0 flex-1">
          <span className="block truncate font-medium">{describeRange(value, today)}</span>
          {value.preset !== "custom" && value.preset !== "all" && (
            <span className="block truncate text-xs text-muted">{presetLabel}</span>
          )}
        </span>
        <AdminIcon name="chevronDown" className={cn("h-4 w-4 shrink-0 text-muted transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div
          id={panelId}
          role="group"
          aria-label="Pilih rentang waktu"
          className="absolute left-0 top-full z-30 mt-2 w-full min-w-0 rounded-xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-900/10 sm:w-[24rem]"
        >
          <fieldset>
            <legend className="sr-only">Preset rentang waktu</legend>
            <div className="grid grid-cols-2 gap-1">
              {AUDIT_RANGE_PRESETS.map((preset) => {
                const checked = value.preset === preset.id;
                return (
                  <label
                    key={preset.id}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-sm transition-colors lg:min-h-9",
                      "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/40",
                      checked ? "bg-primary-soft font-medium text-primary-strong" : "text-ink hover:bg-slate-100"
                    )}
                  >
                    <input
                      type="radio"
                      name={`${panelId}-preset`}
                      value={preset.id}
                      checked={checked}
                      onChange={() => choosePreset(preset.id)}
                      className="h-4 w-4 accent-primary"
                    />
                    {preset.label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          {value.preset === "custom" && (
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 px-1 pt-3">
              <div className="min-w-0">
                <label htmlFor={fromId} className="mb-1 block text-xs font-medium text-ink">
                  Dari
                </label>
                <input
                  id={fromId}
                  type="date"
                  value={value.from ?? ""}
                  max={value.to || today}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? errorId : undefined}
                  onChange={(e) => onChange({ ...value, from: e.target.value })}
                  className={inputClasses({ invalid: Boolean(error), className: "h-11 lg:h-10" })}
                />
              </div>
              <div className="min-w-0">
                <label htmlFor={toId} className="mb-1 block text-xs font-medium text-ink">
                  Sampai
                </label>
                <input
                  id={toId}
                  type="date"
                  value={value.to ?? ""}
                  min={value.from || undefined}
                  max={today}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? errorId : undefined}
                  onChange={(e) => onChange({ ...value, to: e.target.value })}
                  className={inputClasses({ invalid: Boolean(error), className: "h-11 lg:h-10" })}
                />
              </div>
            </div>
          )}

          <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 px-1 pt-2">
            <p className="text-xs text-muted">Diterapkan saat menekan Terapkan filter.</p>
            <Button type="button" size="sm" variant="secondary" onClick={() => close()} className="h-11 shrink-0 lg:h-9">
              Selesai
            </Button>
          </div>
        </div>
      )}

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs text-danger">
          <AdminIcon name="alert" className="h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
